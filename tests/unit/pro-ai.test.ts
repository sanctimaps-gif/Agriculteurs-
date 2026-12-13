import { afterEach, describe, expect, it, vi } from "vitest";
import { buildDemo } from "@/lib/pro/demo";
import { buildFarmContext } from "@/lib/pro/context";
import { FARM_ASSISTANTS, farmAssistantSystemPrompt, getFarmAssistant } from "@/lib/pro/assistants";
import { askFarmAssistant, extractDocument, FarmAiError } from "@/lib/pro/ai-engine";
import { COLLECTION_IDS, collection } from "@/lib/pro/model";

const TODAY = "2026-12-13";

function fakeClient(response: { stop_reason?: string; text: string }) {
  const create = vi.fn().mockResolvedValue({ stop_reason: response.stop_reason ?? "end_turn", content: [{ type: "text", text: response.text }] });
  return { client: { beta: { messages: { create } } } as never, create };
}

describe("contexte transmis aux assistants", () => {
  const ws = buildDemo("polyculture_elevage", TODAY);

  it("n'inclut aucune donnée sans catégorie autorisée", () => {
    const ctx = buildFarmContext(ws, []);
    expect(ctx.text).toBe("");
    expect(ctx.rows).toBe(0);
  });

  it("n'inclut que les catégories autorisées", () => {
    const ctx = buildFarmContext(ws, ["parcelles"]);
    const plots = ws.data.plots.filter((p) => !p.deletedAt);
    expect(ctx.rows).toBe(plots.length);
    for (const p of plots) expect(ctx.text).toContain(String(p.name));
    expect(ctx.text).not.toContain(`# ${collection("expenses").label}`);
    expect(ctx.text).not.toContain("# Exploitation");
  });

  it("signale une démonstration et tronque proprement", () => {
    const all = [...new Set(COLLECTION_IDS.map((c) => collection(c).category))];
    expect(buildFarmContext(ws, all).text).toContain("DONNÉES FICTIVES");
    const small = buildFarmContext(ws, all, 200);
    expect(small.truncated).toBe(true);
    expect(small.text).toContain("extrait tronqué");
  });

  it("exclut les éléments à la corbeille", () => {
    const trashed = { ...ws, data: { ...ws.data, plots: ws.data.plots.map((p, i) => (i === 0 ? { ...p, deletedAt: TODAY } : p)) } };
    expect(buildFarmContext(trashed, ["parcelles"]).text).not.toContain(String(ws.data.plots[0].name));
  });
});

describe("assistants de l'exploitation", () => {
  it("9 assistants, chacun avec un périmètre et les règles absolues", () => {
    expect(FARM_ASSISTANTS).toHaveLength(9);
    for (const a of FARM_ASSISTANTS) {
      expect(a.categories.length).toBeGreaterThan(0);
      const p = farmAssistantSystemPrompt(a, []);
      expect(p).toMatch(/invent/i);
      expect(p).toMatch(/observation/i);
      expect(p).toMatch(/conform/i);
    }
  });

  it("encadre les données comme données et transmet uniquement la dernière question enrichie", async () => {
    const { client, create } = fakeClient({ text: "Réponse." });
    const a = getFarmAssistant("agrigestion")!;
    const out = await askFarmAssistant({ assistant: a, allowed: ["economie"], context: "- dépense 100 €", messages: [{ role: "user", content: "Ma marge ?" }] }, client);
    expect(out).toBe("Réponse.");
    const req = create.mock.calls[0][0];
    expect(req.fallbacks).toBe("default");
    expect(req.messages).toHaveLength(1);
    expect(req.messages[0].content).toContain('<donnees_exploitation categories="economie">');
    expect(req.messages[0].content).toContain("Ma marge ?");
  });

  it("refus et réponse vide sont signalés", async () => {
    const a = FARM_ASSISTANTS[0];
    const input = { assistant: a, allowed: [], context: "", messages: [{ role: "user" as const, content: "?" }] };
    await expect(askFarmAssistant(input, fakeClient({ stop_reason: "refusal", text: "" }).client)).rejects.toBeInstanceOf(FarmAiError);
    await expect(askFarmAssistant(input, fakeClient({ text: "  " }).client)).rejects.toBeInstanceOf(FarmAiError);
  });
});

describe("lecture assistée de documents", () => {
  const valid = {
    type_document: "facture",
    fournisseur: { valeur: "Coop", certitude: "lisible" }, date: { valeur: "2026-03-01", certitude: "lisible" },
    numero: { valeur: "", certitude: "absent" }, montant_ht: { valeur: "100.00", certitude: "lisible" },
    tva: { valeur: "20.00", certitude: "incertain" }, montant_ttc: { valeur: "120.00", certitude: "lisible" },
    categorie_suggeree: "semences", lignes: [], remarques: ["TVA peu lisible"],
  };

  it("accepte une réponse conforme et envoie un PDF comme document", async () => {
    const { client, create } = fakeClient({ text: JSON.stringify(valid) });
    const r = await extractDocument({ mediaType: "application/pdf", data: "AAAA" }, client);
    expect(r.tva.certitude).toBe("incertain");
    expect(create.mock.calls[0][0].messages[0].content[0].type).toBe("document");
    expect(create.mock.calls[0][0].output_config.format.type).toBe("json_schema");
  });

  it("refuse une réponse illisible ou non conforme", async () => {
    await expect(extractDocument({ mediaType: "image/png", data: "AAAA" }, fakeClient({ text: "pas du json" }).client)).rejects.toBeInstanceOf(FarmAiError);
    await expect(extractDocument({ mediaType: "image/png", data: "AAAA" }, fakeClient({ text: JSON.stringify({ ...valid, categorie_suggeree: "inconnue" }) }).client)).rejects.toBeInstanceOf(FarmAiError);
  });
});

describe("route /api/pro/assistant", () => {
  afterEach(() => { vi.unstubAllEnvs(); });

  async function post(body: unknown) {
    // Chemin en variable : la démonstration statique compile sans les routes API.
    const route = "@/app/api/pro/assistant/route";
    const { POST } = (await import(/* @vite-ignore */ route)) as { POST: (r: Request) => Promise<Response> };
    return POST(new Request("http://localhost/api/pro/assistant", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 250)}` }, body: JSON.stringify(body) }));
  }

  it("refuse une catégorie hors du périmètre de l'assistant", async () => {
    const meteo = getFarmAssistant("agrimeteo-pro")!;
    const outside = (["economie", "elevage", "documents"] as const).find((c) => !meteo.categories.includes(c))!;
    const res = await post({ assistantId: meteo.id, allowed: [outside], context: "", messages: [{ role: "user", content: "?" }] });
    expect(res.status).toBe(400);
  });

  it("refuse une requête mal formée", async () => {
    expect((await post({ assistantId: "inconnu", allowed: [], context: "", messages: [] })).status).toBe(400);
  });

  it("répond 503 sans clé configurée", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const res = await post({ assistantId: "agripilotage", allowed: [], context: "", messages: [{ role: "user", content: "Bonjour" }] });
    expect(res.status).toBe(503);
  });
});
