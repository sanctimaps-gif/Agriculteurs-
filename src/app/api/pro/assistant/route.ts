import { z } from "zod";
import { isAiConfigured } from "@/lib/ai/engine";
import { FARM_ASSISTANTS, getFarmAssistant } from "@/lib/pro/assistants";
import { askFarmAssistant, FarmAiError } from "@/lib/pro/ai-engine";
import { CATEGORY_LABELS, type Category } from "@/lib/pro/model";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 300;

const CATS = Object.keys(CATEGORY_LABELS) as [Category, ...Category[]];
const Body = z.object({
  assistantId: z.enum(FARM_ASSISTANTS.map((a) => a.id) as [string, ...string[]]),
  allowed: z.array(z.enum(CATS)).max(CATS.length),
  context: z.string().max(80_000),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) })).min(1).max(20)
    .refine((m) => m[0].role === "user" && m[m.length - 1].role === "user", "La conversation doit commencer et finir par l'utilisateur"),
});

export async function GET() {
  return Response.json({ configured: isAiConfigured() });
}

/** Données d'exploitation transmises au modèle pour cette seule réponse : ni stockage ni journalisation. */
export async function POST(req: Request) {
  const rl = rateLimit(`pro-ai:${clientKey(req)}`, 20, 10 * 60 * 1000);
  if (!rl.ok) return Response.json({ error: `Trop de questions. Réessayez dans ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return Response.json({ error: "Requête invalide." }, { status: 400 }); }
  const assistant = getFarmAssistant(body.assistantId)!;
  if (body.allowed.some((c) => !assistant.categories.includes(c))) return Response.json({ error: "Catégorie de données hors du périmètre de cet assistant." }, { status: 400 });
  if (!isAiConfigured()) return Response.json({ error: "Assistants indisponibles : IA non configurée sur ce serveur." }, { status: 503 });
  try {
    return Response.json({ answer: await askFarmAssistant({ assistant, allowed: body.allowed, context: body.context, messages: body.messages }, undefined, req.signal) });
  } catch (e) {
    if (e instanceof FarmAiError) return Response.json({ error: e.message }, { status: 422 });
    console.error("[pro-assistant]", e instanceof Error ? e.name : "erreur");
    return Response.json({ error: "La réponse a échoué. Réessayez plus tard." }, { status: 502 });
  }
}
