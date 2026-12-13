import { z } from "zod";
import { REGIONS } from "@/content/articles/france";
import { INSTITUTION_SITES } from "@/content/data/sites";
import raw from "../../../contenus/territoires-lieux.json";

export const PLACE_TYPES = {
  exploitation: "Exploitation volontaire", "ferme-pedagogique": "Ferme pédagogique", producteur: "Producteur", cooperative: "Coopérative", marche: "Marché", cuma: "CUMA",
  lycee: "Lycée agricole", formation: "Centre de formation", station: "Station expérimentale", recherche: "Institut de recherche", organisme: "Organisme / institution",
  salon: "Salon", evenement: "Événement", demonstration: "Site de démonstration",
} as const;
export type PlaceType = keyof typeof PLACE_TYPES;

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const https = z.string().url().refine((u) => u.startsWith("https://"), "https obligatoire");
export const PlaceInput = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,80}$/), nom: z.string().min(2).max(160),
  type: z.enum(Object.keys(PLACE_TYPES) as [PlaceType, ...PlaceType[]]),
  presentation: z.string().max(2000).default(""), activites: z.array(z.string().max(80)).default([]), productions: z.array(z.string().max(80)).default([]),
  commune: z.string().min(1).max(120), region: z.string().refine((r) => REGIONS.some((x) => x.slug === r), "Région inconnue").optional(),
  lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180),
  positionExacte: z.boolean().default(false), exploitationPrivee: z.boolean().default(false),
  siteWeb: https.optional(), horaires: z.string().max(300).optional(), source: https, verifieLe: date,
});

export interface Place { id: string; name: string; type: PlaceType; presentation: string; activities: string[]; productions: string[]; commune: string; region?: string; lat: number; lon: number; approximate: boolean; website?: string; hours?: string; href?: string; source: string; verifiedAt?: string }

/** Règle de confidentialité : une exploitation privée n'est localisée qu'à la commune, sauf accord explicite. */
export function publicLocation(p: { lat: number; lon: number; exploitationPrivee: boolean; positionExacte: boolean }) {
  if (p.exploitationPrivee && !p.positionExacte) return { lat: Math.round(p.lat * 100) / 100, lon: Math.round(p.lon * 100) / 100, approximate: true };
  return { lat: p.lat, lon: p.lon, approximate: false };
}

export function toPlace(i: z.infer<typeof PlaceInput>): Place {
  const loc = publicLocation(i);
  return { id: i.id, name: i.nom, type: i.type, presentation: i.presentation, activities: i.activites, productions: i.productions, commune: i.commune, region: i.region, lat: loc.lat, lon: loc.lon, approximate: loc.approximate || !i.positionExacte, website: i.siteWeb, hours: i.horaires, source: i.source, verifiedAt: i.verifieLe };
}

export const PlacesFile = z.object({ lieux: z.array(PlaceInput) });

const INSTITUTIONS: Place[] = INSTITUTION_SITES.map((s, i) => ({ id: `institution-${i}`, name: s.name, type: "organisme", presentation: "", activities: [], productions: [], commune: s.commune, lat: s.lat, lon: s.lon, approximate: true, href: s.href, source: "Fiches Institutions d'AgriTerre (siège, position au centre de la commune)" }));

export const PLACES: Place[] = [...INSTITUTIONS, ...PlacesFile.parse(raw).lieux.map(toPlace)];
