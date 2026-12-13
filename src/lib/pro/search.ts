import { normalize } from "@/lib/search/bm25";
import { COLLECTION_IDS, collection, recordLabel, type BaseRecord, type Category, type CollectionId } from "./model";
import { list, type Workspace } from "./store";

/** Page de l'espace professionnel où se trouve chaque collection. */
export const COLLECTION_PAGE: Record<CollectionId, string> = {
  sites: "/pro/exploitation", members: "/pro/exploitation", plots: "/pro/parcelles", campaigns: "/pro/cultures", crops: "/pro/cultures",
  activities: "/pro/interventions", templates: "/pro/interventions", observations: "/pro/interventions", soilAnalyses: "/pro/sols",
  harvests: "/pro/recoltes", groups: "/pro/elevage", animals: "/pro/elevage", livestockEvents: "/pro/elevage", equipment: "/pro/materiel",
  maintenance: "/pro/materiel", inventory: "/pro/stocks", movements: "/pro/stocks", expenses: "/pro/economie", revenues: "/pro/economie",
  documents: "/pro/documents", tasks: "/pro/calendrier", installations: "/pro/eau", irrigation: "/pro/eau", rotations: "/pro/cultures", simulations: "/pro/simulations",
};

export interface FarmHit { collection: CollectionId; record: BaseRecord; label: string; score: number; text: string }

/** Texte lisible d'un enregistrement (valeurs affichées, références résolues). */
export function recordText(ws: Workspace, c: CollectionId, r: BaseRecord): string {
  const parts: string[] = [collection(c).singular];
  for (const f of collection(c).fields) {
    const v = r[f.key];
    if (v === undefined || f.type === "geometry" || f.type === "files") continue;
    let s: string;
    if (f.type === "select") s = f.options?.find(([k]) => k === v)?.[1] ?? String(v);
    else if (f.type === "ref" && f.ref) s = recordLabel(f.ref, ws.data[f.ref].find((x) => x.id === v));
    else if (f.type === "bool") s = v ? "oui" : "non";
    else s = Array.isArray(v) ? v.join(", ") : String(v);
    parts.push(`${f.label} : ${s}${f.unit ? " " + f.unit : ""}`);
  }
  return parts.join(" · ");
}

/** Recherche plein texte dans les données de l'exploitation (fonctionne hors connexion). */
export function searchFarm(ws: Workspace, query: string, opts: { categories?: Category[]; limit?: number } = {}): FarmHit[] {
  const terms = normalize(query).split(/\s+/).filter((t) => t.length > 1);
  if (!terms.length) return [];
  const hits: FarmHit[] = [];
  for (const c of COLLECTION_IDS) {
    if (opts.categories && !opts.categories.includes(collection(c).category)) continue;
    for (const r of list(ws, c)) {
      const text = recordText(ws, c, r);
      const hay = normalize(text);
      let score = 0;
      for (const t of terms) if (hay.includes(t)) score += t.length > 3 ? 2 : 1;
      if (score > 0) hits.push({ collection: c, record: r, label: recordLabel(c, r), score, text });
    }
  }
  return hits.sort((a, b) => b.score - a.score || String(b.record.updatedAt).localeCompare(String(a.record.updatedAt))).slice(0, opts.limit ?? 30);
}
