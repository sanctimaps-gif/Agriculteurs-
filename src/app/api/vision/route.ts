import { z } from "zod";
import { isAiConfigured } from "@/lib/ai/engine";
import { VISION_CATEGORIES, VisionError, analyzeImage } from "@/lib/ai/vision-engine";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const maxDuration = 120;

const MAX_B64 = 7_000_000; // ≈ 5 Mo d'image
const Body = z.object({
  image: z.object({ mediaType: z.enum(["image/jpeg", "image/png", "image/webp"]), data: z.string().min(100).max(MAX_B64).regex(/^[A-Za-z0-9+/=]+$/) }),
  category: z.enum(Object.keys(VISION_CATEGORIES) as [keyof typeof VISION_CATEGORIES, ...(keyof typeof VISION_CATEGORIES)[]]),
  context: z.string().max(1000).default(""),
});

export async function GET() {
  return Response.json({ configured: isAiConfigured() });
}

/** L'image est transmise au modèle puis oubliée : rien n'est écrit sur disque ni journalisé. */
export async function POST(req: Request) {
  const rl = rateLimit(`vision:${clientKey(req)}`, 10, 10 * 60 * 1000);
  if (!rl.ok) return Response.json({ error: `Trop d'analyses. Réessayez dans ${rl.retryAfter} s.` }, { status: 429, headers: { "Retry-After": String(rl.retryAfter) } });
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "Image ou paramètres invalides (formats JPEG, PNG, WebP ; 5 Mo max)." }, { status: 400 });
  }
  if (!isAiConfigured()) return Response.json({ error: "Analyse d'image indisponible : IA non configurée sur ce serveur." }, { status: 503 });
  try {
    const result = await analyzeImage(body, undefined, req.signal);
    return Response.json({ result });
  } catch (e) {
    if (e instanceof VisionError) return Response.json({ error: e.message }, { status: 422 });
    console.error("[vision]", e instanceof Error ? e.name : "erreur");
    return Response.json({ error: "L'analyse a échoué. Réessayez plus tard." }, { status: 502 });
  }
}
