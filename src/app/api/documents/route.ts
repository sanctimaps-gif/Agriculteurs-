import { z } from "zod";
import { isAiConfigured } from "@/lib/ai/engine";
import { runDocumentsAssistant, selectPassages, type DocumentsEvent } from "@/lib/ai/documents-engine";
import { collectionName, getCollection } from "@/lib/knowledge";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 300;

/** Questions posées à la base documentaire d'un assistant. Les passages sont choisis côté serveur. */
const Body = z.object({
  collectionId: z.string().max(80),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) }))
    .min(1)
    .max(20)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user", "La conversation doit commencer et finir par l'utilisateur"),
});

const sse = (e: DocumentsEvent) => `data: ${JSON.stringify(e)}\n\n`;

export async function GET() {
  return Response.json({ configured: isAiConfigured() });
}

export async function POST(req: Request) {
  const rl = rateLimit(`documents:${clientKey(req)}`, 30, 10 * 60 * 1000);
  if (!rl.ok) return Response.json({ error: `Trop de requêtes. Réessayez dans ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch (e) {
    return Response.json({ error: e instanceof z.ZodError ? e.issues.map((i) => i.message).join(" ; ") : "Requête invalide" }, { status: 400 });
  }
  const collection = getCollection(body.collectionId);
  if (!collection || !collection.passages) return Response.json({ error: "Cet assistant n'a pas encore de documents." }, { status: 404 });
  if (!isAiConfigured()) return Response.json({ error: "IA non configurée sur ce serveur (ANTHROPIC_API_KEY absente). Utilisez le mode hors ligne." }, { status: 503 });

  const passages = await selectPassages(collection.id, body.messages);
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: DocumentsEvent) => controller.enqueue(encoder.encode(sse(e)));
      try {
        await runDocumentsAssistant({ assistant: { name: collectionName(collection), instructions: collection.consignes ?? "" }, messages: body.messages, passages }, emit, req.signal);
      } catch (e) {
        console.error("[documents]", e instanceof Error ? e.message : e);
        emit({ type: "error", message: "L'assistant a rencontré une erreur. Réessayez plus tard ou utilisez le mode hors ligne." });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" } });
}
