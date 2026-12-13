import { z } from "zod";
import { isAiConfigured } from "@/lib/ai/engine";
import { runPrivateAssistant, type PrivateEvent } from "@/lib/ai/private-engine";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 300;

/**
 * « Mes assistants » : reçoit uniquement la question, l'historique et les passages
 * sélectionnés sur l'appareil. Rien n'est stocké ni journalisé côté serveur.
 */
const Body = z.object({
  assistant: z.object({ name: z.string().min(1).max(80), instructions: z.string().max(4000).default("") }),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(12000) }))
    .min(1)
    .max(20)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user", "La conversation doit commencer et finir par l'utilisateur"),
  passages: z
    .array(z.object({ id: z.string().max(200), docName: z.string().max(200), page: z.number().int().positive().nullable(), text: z.string().min(1).max(2000) }))
    .max(12),
});

const sse = (e: PrivateEvent) => `data: ${JSON.stringify(e)}\n\n`;

export async function GET() {
  return Response.json({ configured: isAiConfigured() });
}

export async function POST(req: Request) {
  const rl = rateLimit(`mes-sources:${clientKey(req)}`, 30, 10 * 60 * 1000);
  if (!rl.ok) return Response.json({ error: `Trop de requêtes. Réessayez dans ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  if (!isAiConfigured()) return Response.json({ error: "IA non configurée sur ce serveur (ANTHROPIC_API_KEY absente). Utilisez le mode hors ligne." }, { status: 503 });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch (e) {
    return Response.json({ error: e instanceof z.ZodError ? e.issues.map((i) => i.message).join(" ; ") : "Requête invalide" }, { status: 400 });
  }
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (e: PrivateEvent) => controller.enqueue(encoder.encode(sse(e)));
      try {
        await runPrivateAssistant(body, emit, req.signal);
      } catch (e) {
        console.error("[mes-sources]", e instanceof Error ? e.message : e);
        emit({ type: "error", message: "L'assistant a rencontré une erreur. Réessayez plus tard ou utilisez le mode hors ligne." });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" } });
}
