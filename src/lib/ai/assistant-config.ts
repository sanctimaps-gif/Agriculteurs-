import { SECTIONS, getSection, type Section } from "@/content/sections";
import { SOURCES } from "@/content/sources";
import type { Source } from "@/lib/types";
import { COMMON_RULES, getPersona, type Persona } from "./personas";

export type SearchMode = "officielles" | "scientifiques" | "elargie";

export const SEARCH_MODE_LABELS: Record<SearchMode, string> = {
  officielles: "Sources officielles uniquement",
  scientifiques: "Sources scientifiques prioritaires",
  elargie: "Recherche documentaire élargie",
};

export interface AssistantConfig {
  section: Section;
  persona: Persona;
  /** Rubriques consultables par recherche_agriterre (rubrique + rubriques liées) */
  searchSections: string[];
  sources: Source[];
}

/** Sources autorisées pour une rubrique : catégories + sources explicites + sources qui citent la rubrique. */
export function sourcesForSection(section: Section): Source[] {
  const extra = new Set(section.extraSourceIds ?? []);
  const persona = getPersona(section.persona);
  for (const id of persona.prioritySourceIds) extra.add(id);
  return SOURCES.filter(
    (s) => section.sourceCategories.includes(s.category) || extra.has(s.id) || s.sections.includes(section.id),
  );
}

export function getAssistantConfig(sectionId: string): AssistantConfig {
  const section = getSection(sectionId);
  const persona = getPersona(section.persona);
  return {
    section,
    persona,
    searchSections: [section.id, ...(section.related ?? [])],
    sources: sourcesForSection(section),
  };
}

/** Domaines autorisés pour la recherche web, selon le mode (max 60 domaines). */
export function allowedDomains(cfg: AssistantConfig, mode: SearchMode): string[] {
  const maxLevel = mode === "officielles" ? 1 : mode === "scientifiques" ? 2 : 5;
  const priority = new Set(cfg.persona.prioritySourceIds);
  const list = cfg.sources
    .filter((s) => s.level <= maxLevel || (mode !== "officielles" && priority.has(s.id) && s.level <= 3))
    .sort((a, b) => Number(priority.has(b.id)) - Number(priority.has(a.id)) || a.level - b.level)
    .map((s) => s.domain);
  return [...new Set(list)].slice(0, 60);
}

/** Prompt système stable (pour le cache) : règles communes + persona + rubrique. */
export function buildSystemPrompt(cfg: AssistantConfig): string {
  const { persona, section } = cfg;
  const srcLines = cfg.sources
    .slice()
    .sort((a, b) => a.level - b.level)
    .slice(0, 40)
    .map((s) => `- ${s.name} (niveau ${s.level}) — ${s.url}`)
    .join("\n");
  const related = (section.related ?? [])
    .map((id) => SECTIONS.find((s) => s.id === id)?.title)
    .filter(Boolean)
    .join(", ");
  return `${COMMON_RULES}

## Ton identité
Tu es **${persona.name}** — ${persona.tagline}.
Périmètre : ${persona.scope}
${persona.instructions}
Limites à rappeler quand c'est pertinent : ${persona.limits}

## Rubrique où se trouve l'utilisateur
Rubrique : « ${section.title} » (${section.path}).
Focus de la rubrique : ${section.aiFocus}
${related ? `Rubriques liées dont tu peux consulter les contenus (en le signalant) : ${related}.` : ""}

## Sources prioritaires de ta rubrique (hiérarchie : 1 officiel > 2 recherche > 3 professionnel > 4 ONG > 5 presse ; ce n'est pas un classement automatique de vérité)
${srcLines}

Une organisation est source primaire pour ses propres positions ; un ministère pour ses décisions ; un organisme statistique pour ses données. Sur un sujet controversé, ne t'appuie jamais sur une seule catégorie de sources.`;
}
