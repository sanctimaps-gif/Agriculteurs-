import type { WidgetId } from "./store";

/** Types de production : configurent les modules et le tableau de bord, modifiables à tout moment. */
export const PROFILES = {
  grandes_cultures: { label: "Grandes cultures", hint: "Céréales, oléagineux, protéagineux, betterave…", plotWord: "parcelle" },
  elevage: { label: "Élevage", hint: "Bovins, ovins, caprins, porcins, volailles…", plotWord: "parcelle" },
  maraichage: { label: "Maraîchage", hint: "Planches, serres, productions diversifiées", plotWord: "planche" },
  arboriculture: { label: "Arboriculture", hint: "Vergers, rangs, plantations", plotWord: "parcelle" },
  viticulture: { label: "Viticulture", hint: "Parcelles de vigne, rangs, vendanges", plotWord: "parcelle" },
  polyculture_elevage: { label: "Polyculture-élevage", hint: "Cultures et animaux liés (fourrages, effluents)", plotWord: "parcelle" },
} as const;
export type ProfileId = keyof typeof PROFILES;
export const PROFILE_IDS = Object.keys(PROFILES) as ProfileId[];

export interface ModuleDef {
  id: string;
  label: string;
  href: string;
  /** Profils pour lesquels le module est activé par défaut ; vide = tous */
  for: ProfileId[];
  short: string;
}

const ANIMAL: ProfileId[] = ["elevage", "polyculture_elevage"];
const CROPS: ProfileId[] = ["grandes_cultures", "maraichage", "arboriculture", "viticulture", "polyculture_elevage"];

export const MODULES: ModuleDef[] = [
  { id: "tableau", label: "Tableau de bord", href: "/pro", for: [], short: "Accueil" },
  { id: "exploitation", label: "Mon exploitation", href: "/pro/exploitation", for: [], short: "Exploitation" },
  { id: "parcelles", label: "Parcelles et carte", href: "/pro/parcelles", for: CROPS.concat("elevage"), short: "Parcelles" },
  { id: "cultures", label: "Cultures et campagnes", href: "/pro/cultures", for: CROPS, short: "Cultures" },
  { id: "interventions", label: "Carnet d'interventions", href: "/pro/interventions", for: [], short: "Carnet" },
  { id: "sols", label: "Sols et agronomie", href: "/pro/sols", for: CROPS, short: "Sols" },
  { id: "elevage", label: "Élevage", href: "/pro/elevage", for: ANIMAL, short: "Élevage" },
  { id: "materiel", label: "Matériel", href: "/pro/materiel", for: [], short: "Matériel" },
  { id: "stocks", label: "Stocks", href: "/pro/stocks", for: [], short: "Stocks" },
  { id: "recoltes", label: "Récoltes et productions", href: "/pro/recoltes", for: CROPS, short: "Récoltes" },
  { id: "meteo", label: "Météo agricole", href: "/pro/meteo", for: [], short: "Météo" },
  { id: "eau", label: "Irrigation et eau", href: "/pro/eau", for: ["grandes_cultures", "maraichage", "arboriculture", "viticulture"], short: "Eau" },
  { id: "economie", label: "Gestion économique", href: "/pro/economie", for: [], short: "Économie" },
  { id: "documents", label: "Documents", href: "/pro/documents", for: [], short: "Documents" },
  { id: "calendrier", label: "Calendrier et tâches", href: "/pro/calendrier", for: [], short: "Tâches" },
  { id: "analyses", label: "Analyses et indicateurs", href: "/pro/analyses", for: [], short: "Analyses" },
  { id: "simulations", label: "Simulateurs", href: "/pro/simulations", for: [], short: "Simulations" },
  { id: "assistants", label: "Assistants IA", href: "/pro/assistants", for: [], short: "Assistants" },
  { id: "donnees", label: "Données, import, export", href: "/pro/donnees", for: [], short: "Données" },
];

/** Modules actifs : défaut selon les profils, puis choix explicites de l'utilisateur. */
export function activeModules(profiles: ProfileId[], overrides: Partial<Record<string, boolean>> = {}): ModuleDef[] {
  return MODULES.filter((m) => {
    if (m.id === "tableau" || m.id === "exploitation" || m.id === "donnees") return true;
    if (overrides[m.id] !== undefined) return overrides[m.id];
    return m.for.length === 0 || profiles.length === 0 || m.for.some((p) => profiles.includes(p));
  });
}

/** Ordre des blocs du tableau de bord proposé selon le système de production. */
export function defaultWidgets(profiles: ProfileId[]): WidgetId[] {
  const animal = profiles.some((p) => ANIMAL.includes(p));
  const crops = profiles.some((p) => CROPS.includes(p));
  const w: WidgetId[] = ["alertes", "travaux"];
  if (crops) w.push("carte", "cultures");
  if (animal) w.push("elevage");
  w.push("meteo", "stocks", "economie", "activite", "calendrier");
  if (profiles.includes("maraichage") || profiles.includes("arboriculture")) w.push("eau");
  return w;
}

export const WIDGET_LABELS: Record<WidgetId, string> = {
  carte: "Ma carte agricole",
  cultures: "Mes cultures",
  travaux: "Mes travaux",
  stocks: "Mes stocks",
  alertes: "Mes alertes",
  economie: "Mes indicateurs économiques",
  activite: "Mon activité récente",
  calendrier: "Mon calendrier",
  elevage: "Mes élevages",
  meteo: "Météo de l'exploitation",
  eau: "Eau et irrigation",
};
