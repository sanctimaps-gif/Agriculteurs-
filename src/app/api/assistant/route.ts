import { z } from "zod";
import { SECTIONS } from "@/content/sections";
import { isAiConfigured, runAssistant, type EngineEvent } from "@/lib/ai/engine";
import { searchPassages } from "@/lib/search/corpus";
import { getAssistantConfig } from "@/lib/ai/assistant-config";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { logAiExchange } from "@/lib/ai/logging";
import { RESPONSE_MODES, type ResponseMode } from "@/lib/ai/orchestrator";

export const maxDuration = 300;

const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;

const Body = z.object({
  sectionId: z.string().refine((id) => SECTIONS.some((s) => s.id === id), "Rubrique inconnue"),
  mode: z.enum(["officielles", "scientifiques", "elargie"]).default("scientifiques"),
  webSearch: z.boolean().default(true),
  responseMode: z.enum(Object.keys(RESPONSE_MODES) as [ResponseMode, ...ResponseMode[]]).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) }))
    .min(1)
    .max(30)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user", "La conversation doit commencer et finir par l'utilisateur"),
  attachment: z
    .object({
      name: z.string().max(200),
      mediaType: z.enum(["application/pdf", "text/plain", "text/markdown", "text/csv"]),
      data: z.string().max(Math.ceil((MAX_ATTACHMENT_BYTES * 4) / 3) + 8),
    })
    .nullish(),
});

function sse(e: EngineEvent): string {
  return `data: ${JSON.stringify(e)}\n\n`;
}

export async function POST(req: Request) {
  const rl = rateLimit(`ai:${clientKey(req)}`, 20, 10 * 60 * 1000);
  if (!rl.ok) {
    return Response.json({ error: `Trop de requêtes. Réessayez dans ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  }
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues.map((i) => i.message).join(" ; ") : "Requête invalide";
    return Response.json({ error: msg }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const lastQuestion = body.messages[body.messages.length - 1].content;

  // Mode dégradé honnête : sans clé API, on renvoie uniquement les passages documentaires.
  if (!isAiConfigured()) {
    const cfg = getAssistantConfig(body.sectionId);
    const passages = searchPassages(lastQuestion, { sections: cfg.searchSections, limit: 5 });
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(encoder.encode(sse({ type: "status", message: "IA non configurée : recherche documentaire seule." })));
        const text =
          `**L'assistant IA n'est pas configuré sur ce serveur** (variable \`ANTHROPIC_API_KEY\` absente). ` +
          `Voici les passages de la bibliothèque AgriTerre les plus pertinents pour votre question — sans reformulation par une IA :\n\n` +
          (passages.length
            ? passages.map((p, i) => `**[${i + 1}] ${p.title}**\n\n${p.text.slice(0, 500)}${p.text.length > 500 ? "…" : ""}`).join("\n\n")
            : "_Aucun passage trouvé._");
        controller.enqueue(encoder.encode(sse({ type: "text", text })));
        passages.forEach((p) => controller.enqueue(encoder.encode(sse({ type: "citation", citation: { kind: "agriterre", title: p.title, url: p.url, publisher: "AgriTerre" } }))));
        controller.enqueue(encoder.encode(sse({ type: "done", stopReason: "no_ai" })));
        controller.close();
      },
    });
    return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" } });
  }

  const stream = new ReadableStream({
    async start(controller) {
      let answer = "";
      const citations: unknown[] = [];
      const emit = (e: EngineEvent) => {
        if (e.type === "text") answer += e.text;
        if (e.type === "citation") citations.push(e.citation);
        controller.enqueue(encoder.encode(sse(e)));
      };
      try {
        await runAssistant(body, emit, req.signal);
        await logAiExchange({ sectionId: body.sectionId, mode: body.mode, question: lastQuestion, answer, citations }).catch(() => {});
      } catch (e) {
        const message = e instanceof Error ? e.message : "Erreur inconnue";
        console.error("[assistant]", message);
        emit({ type: "error", message: "L'assistant a rencontré une erreur. Réessayez plus tard." });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" } });
}

export async function GET() {
  return Response.json({ configured: isAiConfigured() });
}
