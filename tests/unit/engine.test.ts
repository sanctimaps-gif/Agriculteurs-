import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runAssistant, type EngineEvent } from "@/lib/ai/engine";

/**
 * Test d'intégration du moteur IA contre une API Messages simulée (aucun appel réel) :
 * boucle d'outils, résultat d'outil renvoyé, citations, prompt système et domaines web autorisés.
 */

const requests: Record<string, unknown>[] = [];
let server: Server;

function sse(events: object[]) {
  return events.map((e) => `event: ${(e as { type: string }).type}\ndata: ${JSON.stringify(e)}\n\n`).join("");
}

const start = (id: string) => ({
  type: "message_start",
  message: { id, type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 10, output_tokens: 1 } },
});

beforeAll(async () => {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      requests.push(JSON.parse(body));
      res.writeHead(200, { "content-type": "text/event-stream" });
      if (requests.length === 1) {
        res.end(sse([
          start("msg_1"),
          { type: "content_block_start", index: 0, content_block: { type: "tool_use", id: "toolu_1", name: "recherche_agriterre", input: {} } },
          { type: "content_block_delta", index: 0, delta: { type: "input_json_delta", partial_json: JSON.stringify({ requete: "septoriose blé tendre", toutes_rubriques: false }) } },
          { type: "content_block_stop", index: 0 },
          { type: "message_delta", delta: { stop_reason: "tool_use", stop_sequence: null }, usage: { output_tokens: 20 } },
          { type: "message_stop" },
        ]));
      } else {
        res.end(sse([
          start("msg_2"),
          { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
          { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "La septoriose est une maladie du blé [1]." } },
          { type: "content_block_stop", index: 0 },
          { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 12 } },
          { type: "message_stop" },
        ]));
      }
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  process.env.ANTHROPIC_API_KEY = "cle-de-test";
});

afterAll(() => server.close());

describe("moteur IA (API simulée)", () => {
  it("exécute la boucle d'outils et diffuse texte et citations", async () => {
    const events: EngineEvent[] = [];
    await runAssistant(
      { sectionId: "cultures", mode: "scientifiques", webSearch: true, messages: [{ role: "user", content: "Qu'est-ce que la septoriose ?" }] },
      (e) => events.push(e),
    );

    expect(requests).toHaveLength(2);
    const first = requests[0] as { system: { text: string }[]; tools: { name: string; type?: string; allowed_domains?: string[] }[]; model: string };
    expect(first.model).toBe("claude-opus-5-5");
    expect(first.system[0].text).toContain("DONNÉES");
    const web = first.tools.find((t) => t.name === "web_search");
    expect(web?.allowed_domains?.length).toBeGreaterThan(0);
    expect(web?.allowed_domains?.every((d) => !d.includes("/"))).toBe(true);

    const second = requests[1] as { messages: { role: string; content: unknown }[] };
    const toolResult = JSON.stringify(second.messages.at(-1));
    expect(toolResult).toContain("tool_result");
    expect(toolResult).toContain("toolu_1");
    expect(toolResult).toContain("Blé tendre");

    const text = events.filter((e) => e.type === "text").map((e) => (e as { text: string }).text).join("");
    expect(text).toContain("La septoriose est une maladie du blé");
    expect(events.some((e) => e.type === "citation" && (e as { citation: { kind: string } }).citation.kind === "agriterre")).toBe(true);
    expect(events.at(-1)?.type).toBe("done");
  });
});
