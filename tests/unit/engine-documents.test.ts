import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = { mode: "documents_uniquement" as "documents_uniquement" | "documents_en_priorite" };
vi.mock("@/lib/knowledge", () => ({
  getCollection: (id: string) => (id === "agribio" ? { id, nom: null, description: null, consignes: null, mode: state.mode, documents: [], passages: 1 } : undefined),
  collectionName: () => "AgriBio",
  loadPassagesServer: async () => [{ id: "p1", docId: "d", docName: "Guide de conversion", page: 2, text: "La conversion dure deux ans pour les cultures annuelles." }],
}));

const { runAssistant } = await import("@/lib/ai/engine");
type Ev = Parameters<Parameters<typeof runAssistant>[1]>[0];

const requests: { tools?: { name: string }[]; system: { text: string }[]; messages: { content: unknown }[] }[] = [];
let server: Server;
const ev = (e: object) => `event: ${(e as { type: string }).type}\ndata: ${JSON.stringify(e)}\n\n`;

beforeAll(async () => {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      requests.push(JSON.parse(body));
      res.writeHead(200, { "content-type": "text/event-stream" });
      res.end([
        { type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 5, output_tokens: 1 } } },
        { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
        { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Deux ans." } },
        { type: "content_block_delta", index: 0, delta: { type: "citations_delta", citation: { type: "content_block_location", cited_text: "La conversion dure deux ans pour les cultures annuelles.", document_index: 0, document_title: "Guide de conversion", start_block_index: 0, end_block_index: 1 } } },
        { type: "content_block_stop", index: 0 },
        { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 3 } },
        { type: "message_stop" },
      ].map(ev).join(""));
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.ANTHROPIC_API_KEY = "cle-de-test";
});
afterAll(() => server.close());
beforeEach(() => {
  requests.length = 0;
});

describe("assistant de rubrique avec documents fournis", () => {
  it("mode documents_uniquement : aucun outil, aucun web, uniquement les passages, citation avec page", async () => {
    state.mode = "documents_uniquement";
    const events: Ev[] = [];
    await runAssistant({ sectionId: "bio", mode: "elargie", webSearch: true, messages: [{ role: "user", content: "Combien de temps dure la conversion ?" }] }, (e) => events.push(e));
    expect(requests).toHaveLength(1);
    expect(requests[0].tools ?? []).toHaveLength(0);
    expect(requests[0].system[0].text).toContain("UNIQUEMENT à partir des documents");
    expect(JSON.stringify(requests[0].messages)).toContain("[page 2] La conversion dure deux ans");
    expect(events.find((e) => e.type === "citation")).toMatchObject({ citation: { kind: "document", title: "Guide de conversion, p. 2" } });
  });

  it("mode documents_en_priorite : l'outil documents_fournis est proposé en premier", async () => {
    state.mode = "documents_en_priorite";
    await runAssistant({ sectionId: "bio", mode: "elargie", webSearch: false, messages: [{ role: "user", content: "Durée de conversion ?" }] }, () => {});
    expect(requests[0].tools?.[0].name).toBe("documents_fournis");
    expect(requests[0].system[0].text).toContain("BASE DOCUMENTAIRE PRIORITAIRE");
  });

  it("une rubrique sans documents garde son fonctionnement habituel", async () => {
    await runAssistant({ sectionId: "sols", mode: "elargie", webSearch: false, messages: [{ role: "user", content: "Qu'est-ce que l'humus ?" }] }, () => {});
    expect(requests[0].tools?.map((t) => t.name)).not.toContain("documents_fournis");
  });
});
