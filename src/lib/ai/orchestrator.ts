import { SECTIONS } from "@/content/sections";
import { Bm25Index } from "@/lib/search/bm25";
import { getPersona } from "./personas";

/**
 * Orchestrateur d'AgriTerre Assistant : un seul moteur partagé, qui identifie les
 * domaines concernés par une question et mobilise les contextes des assistants
 * spécialisés (rubriques, sources, bases documentaires) au lieu d'instances séparées.
 */
const EXCLUDED = new Set(["accueil", "admin", "assistant", "assistants", "outils", "decouvrir", "encyclopedie", "communaute", "bibliotheque"]);

export interface Route { sectionId: string; sectionTitle: string; path: string; personaId: string; personaName: string; score: number }

let index: Bm25Index<{ sectionId: string }> | null = null;
function getIndex() {
  if (index) return index;
  index = new Bm25Index<{ sectionId: string }>();
  for (const s of SECTIONS) {
    if (EXCLUDED.has(s.id)) continue;
    const p = getPersona(s.persona);
    index.add({ id: s.id, title: s.title, meta: { sectionId: s.id }, text: [s.description, s.aiFocus, ...(s.suggestions ?? []), p.scope, p.tagline].join(" ") });
  }
  return index;
}

/** Domaines pertinents (au plus `k`), avec un seuil relatif pour éviter les rubriques peu liées. */
export function routeQuestion(question: string, k = 4): Route[] {
  const hits = getIndex().search(question, { limit: k * 2 });
  if (!hits.length) return [];
  const top = hits[0].score;
  const seen = new Set<string>();
  const out: Route[] = [];
  for (const h of hits) {
    if (h.score < top * 0.35) break;
    const s = SECTIONS.find((x) => x.id === h.doc.meta.sectionId)!;
    if (seen.has(s.persona)) continue;
    seen.add(s.persona);
    const p = getPersona(s.persona);
    out.push({ sectionId: s.id, sectionTitle: s.shortTitle ?? s.title, path: s.path, personaId: p.id, personaName: p.name, score: Math.round(h.score * 100) / 100 });
    if (out.length >= k) break;
  }
  return out;
}

export { RESPONSE_MODES, type ResponseMode } from "./response-modes";
import { RESPONSE_MODES, type ResponseMode } from "./response-modes";

/** Complément de consignes pour l'orchestrateur (ajouté après le prompt système stable). */
export function orchestratorInstructions(routes: Route[], mode: ResponseMode): string {
  const domains = routes.length
    ? routes.map((r) => `- ${r.sectionTitle} (assistant ${r.personaName}, ${r.path})`).join("\n")
    : "- Aucun domaine précis identifié : cherche dans toutes les rubriques.";
  return `## Orchestration (AgriTerre Assistant)
Domaines identifiés automatiquement pour cette question :
${domains}

Méthode : 1) comprends la question ; 2) cherche avec recherche_agriterre en mettant toutes_rubriques à true, une requête par domaine si nécessaire ; 3) interroge les données chiffrées disponibles si la question en appelle ; 4) vérifie dates et territoires ; 5) compare les résultats sans inventer de consensus ; 6) construis la réponse ; 7) termine par « Pour approfondir » en renvoyant vers les assistants spécialisés ci-dessus.
Dans la réponse, distingue explicitement : informations de sources officielles, résultats scientifiques, données statistiques (avec année), positions d'organisations (avec document), hypothèses, et informations indisponibles.
Mode de réponse demandé : ${RESPONSE_MODES[mode].label}. ${RESPONSE_MODES[mode].instruction}`;
}
