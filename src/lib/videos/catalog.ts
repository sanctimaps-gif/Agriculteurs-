import { z } from "zod";
import raw from "../../../contenus/videotheque.json";

export const VIDEO_CATEGORIES = ["Agriculture française", "Agriculture mondiale", "Agriculture biologique", "Cultures", "Élevage", "Agronomie", "Sols", "Eau", "Environnement", "Agroécologie", "Sciences", "Recherche", "Machines", "Robotique", "Métiers", "Formations", "Économie", "Institutions", "Syndicats", "Histoire agricole", "Alimentation"] as const;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const url = z.string().url().refine((u) => u.startsWith("https://"), "URL https obligatoire");

export const Video = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,80}$/),
  titre: z.string().min(3).max(200),
  description: z.string().min(10).max(2000),
  createur: z.string().min(2).max(120),
  organisme: z.string().max(120).optional(),
  date,
  dureeMinutes: z.number().positive().max(1000),
  langue: z.string().min(2).max(10),
  sousTitres: z.array(z.string().max(10)).default([]),
  categorie: z.enum(VIDEO_CATEGORIES),
  themes: z.array(z.string().max(60)).default([]),
  territoire: z.string().max(80),
  sourceUrl: url,
  licence: z.string().min(3).max(200),
  niveau: z.enum(["decouverte", "college", "lycee", "superieur", "professionnel"]).optional(),
  chapitres: z.array(z.object({ debutSecondes: z.number().int().min(0), titre: z.string().max(120) })).default([]),
  resume: z.string().max(4000).optional(),
  documents: z.array(z.object({ titre: z.string().max(200), url })).default([]),
  /** Parcours d'apprentissage où la vidéo est proposée (identifiants de src/lib/learning/paths.ts) */
  parcours: z.array(z.string()).default([]),
  verifieLe: date,
});
export type Video = z.infer<typeof Video>;

export const Catalog = z.object({ videos: z.array(Video) }).superRefine((c, ctx) => {
  const ids = new Set<string>();
  c.videos.forEach((v, i) => { if (ids.has(v.id)) ctx.addIssue({ code: "custom", message: `Identifiant en double : ${v.id}`, path: ["videos", i, "id"] }); ids.add(v.id); });
});

export const VIDEOS: Video[] = Catalog.parse(raw).videos;

/** Lecteur intégré officiel quand la plateforme le permet, sinon null (simple lien). */
export function embedUrl(sourceUrl: string): string | null {
  let u: URL;
  try { u = new URL(sourceUrl); } catch { return null; }
  const host = u.hostname.replace(/^www\.|^m\./, "");
  if (host === "youtube.com" && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.searchParams.get("v")!)}`;
  if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(u.pathname.slice(1))}`;
  if (host === "vimeo.com" && /^\/\d+/.test(u.pathname)) return `https://player.vimeo.com/video/${u.pathname.split("/")[1]}?dnt=1`;
  if (host === "dailymotion.com" && u.pathname.startsWith("/video/")) return `https://www.dailymotion.com/embed/video/${u.pathname.split("/")[2]}`;
  return null;
}
