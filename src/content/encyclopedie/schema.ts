import type { ContentLevel, EditorialStatus, SourceRef } from "@/lib/types";
import { getSource } from "@/content/sources";

/** Référence vers une source du registre (URL officielle, jamais inventée). */
export function ref(sourceId: string, note?: string): SourceRef {
  const s = getSource(sourceId);
  if (!s) throw new Error(`Source inconnue dans le registre : ${sourceId}`);
  return { sourceId, title: s.name, url: s.url, publisher: s.organisation, note };
}

export const LEVELS: { id: ContentLevel; label: string; description: string }[] = [
  { id: "decouverte", label: "Découverte", description: "L'essentiel, en mots simples" },
  { id: "approfondissement", label: "Approfondissement", description: "Agronomie et conduite détaillées" },
  { id: "scientifique", label: "Scientifique", description: "Botanique, physiologie, pathologie" },
  { id: "professionnel", label: "Professionnel", description: "Itinéraire technique, marché, réglementation" },
];

const D: ContentLevel = "decouverte";
const A: ContentLevel = "approfondissement";
const S: ContentLevel = "scientifique";
const P: ContentLevel = "professionnel";

/** Les 27 rubriques d'une fiche culture (partie 6.1) et les niveaux où elles s'affichent. */
export const CROP_FIELDS = [
  { key: "origine", label: "Origine", levels: [D, A, S] },
  { key: "repartition", label: "Répartition géographique", levels: [D, A, P] },
  { key: "varietes", label: "Variétés", levels: [A, S, P] },
  { key: "climat", label: "Conditions climatiques", levels: [D, A, S, P] },
  { key: "sol", label: "Besoins en sol", levels: [A, S, P] },
  { key: "eau", label: "Besoins en eau", levels: [D, A, S, P] },
  { key: "nutrition", label: "Besoins nutritifs", levels: [A, S, P] },
  { key: "cycle", label: "Cycle de développement", levels: [D, A, S] },
  { key: "calendrier", label: "Calendrier cultural", levels: [D, A, P] },
  { key: "techniques", label: "Techniques de production", levels: [A, P] },
  { key: "rotation", label: "Rotation", levels: [A, S, P] },
  { key: "maladies", label: "Maladies", levels: [A, S, P] },
  { key: "ravageurs", label: "Ravageurs", levels: [A, S, P] },
  { key: "adventices", label: "Adventices", levels: [A, P] },
  { key: "prevention", label: "Méthodes de prévention", levels: [A, S, P] },
  { key: "recolte", label: "Récolte", levels: [D, A, P] },
  { key: "rendements", label: "Rendements documentés", levels: [A, P] },
  { key: "stockage", label: "Stockage", levels: [A, P] },
  { key: "transformation", label: "Transformation", levels: [D, A, P] },
  { key: "commercialisation", label: "Commercialisation", levels: [P] },
  { key: "debouches", label: "Débouchés", levels: [D, A, P] },
  { key: "environnement", label: "Impacts environnementaux", levels: [D, A, S, P] },
  { key: "reglementation", label: "Réglementation", levels: [P] },
] as const;

export type CropFieldKey = (typeof CROP_FIELDS)[number]["key"];

export interface Crop {
  slug: string;
  name: string;
  scientificName: string;
  family: string;
  category: "cereale" | "oleagineux" | "proteagineux" | "industrielle" | "fourragere" | "vigne" | "arboriculture" | "legumes" | "plantes" | "tropicale" | "energetique";
  status: EditorialStatus;
  summary: string; // niveau découverte
  fields: Partial<Record<CropFieldKey, string>>;
  related?: { href: string; label: string }[];
  sources: SourceRef[];
  verifiedAt?: string;
}

export const CROP_CATEGORY_LABELS: Record<Crop["category"], string> = {
  cereale: "Céréales",
  oleagineux: "Oléagineux",
  proteagineux: "Protéagineux et légumineuses",
  industrielle: "Cultures industrielles",
  fourragere: "Fourrages et prairies",
  vigne: "Vigne",
  arboriculture: "Arboriculture fruitière",
  legumes: "Légumes",
  plantes: "Plantes aromatiques et médicinales",
  tropicale: "Cultures tropicales",
  energetique: "Cultures énergétiques",
};

/** Mention standard : AgriTerre n'affiche pas de rendement chiffré non sourcé. */
export const YIELD_NOTE =
  "AgriTerre n'affiche pas de valeur de rendement sans source datée. Les rendements varient fortement selon l'année, le sol, le climat et la conduite : consultez les séries officielles (Agreste pour la France, FAOSTAT pour les comparaisons internationales) et, pour les céréales, le comparateur AgriTerre alimenté en direct par la Banque mondiale.";
