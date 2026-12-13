import { z } from "zod";
import { isAiConfigured } from "@/lib/ai/engine";
import { extractDocument, FarmAiError } from "@/lib/pro/ai-engine";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 120;

const Body = z.object({
  file: z.object({ mediaType: z.enum(["application/pdf", "image/jpeg", "image/png", "image/webp"]), data: z.string().min(100).max(14_000_000).regex(/^[A-Za-z0-9+/=]+$/) }),
});

export async function GET() {
  return Response.json({ configured: isAiConfigured() });
}

/** Le document est lu puis oublié : rien n'est écrit ni journalisé côté serveur. */
export async function POST(req: Request) {
  const rl = rateLimit(`pro-extract:${clientKey(req)}`, 10, 10 * 60 * 1000);
  if (!rl.ok) return Response.json({ error: `Trop de lectures. Réessayez dans ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return Response.json({ error: "Fichier invalide (PDF, JPEG, PNG ou WebP, 10 Mo max)." }, { status: 400 }); }
  if (!isAiConfigured()) return Response.json({ error: "Lecture assistée indisponible : IA non configurée sur ce serveur." }, { status: 503 });
  try {
    return Response.json({ result: await extractDocument(body.file, undefined, req.signal) });
  } catch (e) {
    if (e instanceof FarmAiError) return Response.json({ error: e.message }, { status: 422 });
    console.error("[pro-extraction]", e instanceof Error ? e.name : "erreur");
    return Response.json({ error: "La lecture a échoué. Réessayez plus tard." }, { status: 502 });
  }
}
