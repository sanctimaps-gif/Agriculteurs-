import type { Category } from "./model";

/**
 * Droits par rôle. Ce tableau est la référence commune de l'interface et des politiques RLS
 * (supabase/migrations/0009_farm_pro.sql, fonction farm_can). Sur un appareil sans compte,
 * il sert à préparer les invitations et à prévisualiser ce que verra chaque membre :
 * seule la base de données (RLS) applique réellement les droits entre utilisateurs.
 */
export type Role = "proprietaire" | "associe" | "salarie" | "famille" | "stagiaire" | "conseiller" | "comptable" | "prestataire";
export type Action = "lire" | "ecrire" | "exporter" | "gerer";

export const ROLE_LABELS: Record<Role, string> = {
  proprietaire: "Responsable",
  associe: "Associé",
  salarie: "Salarié",
  famille: "Membre de la famille",
  stagiaire: "Stagiaire",
  conseiller: "Conseiller",
  comptable: "Comptable",
  prestataire: "Prestataire autorisé",
};

const ALL: Category[] = ["exploitation", "parcelles", "cultures", "interventions", "sols", "elevage", "materiel", "stocks", "recoltes", "eau", "economie", "documents", "calendrier"];
const TERRAIN: Category[] = ["parcelles", "cultures", "interventions", "sols", "elevage", "materiel", "stocks", "recoltes", "eau", "calendrier"];

type Matrix = Record<Action, Category[]>;
export const ROLE_MATRIX: Record<Role, Matrix> = {
  proprietaire: { lire: ALL, ecrire: ALL, exporter: ALL, gerer: ALL },
  associe: { lire: ALL, ecrire: ALL, exporter: ALL, gerer: [] },
  salarie: { lire: [...TERRAIN, "exploitation"], ecrire: ["interventions", "cultures", "elevage", "stocks", "recoltes", "eau", "calendrier"], exporter: [], gerer: [] },
  famille: { lire: [...TERRAIN, "exploitation"], ecrire: ["interventions", "calendrier"], exporter: [], gerer: [] },
  stagiaire: { lire: ["parcelles", "cultures", "interventions", "elevage", "materiel", "calendrier"], ecrire: ["interventions"], exporter: [], gerer: [] },
  conseiller: { lire: ["exploitation", "parcelles", "cultures", "interventions", "sols", "elevage", "recoltes", "eau"], ecrire: [], exporter: [], gerer: [] },
  comptable: { lire: ["exploitation", "economie", "documents", "stocks"], ecrire: [], exporter: ["economie"], gerer: [] },
  prestataire: { lire: ["parcelles", "interventions", "calendrier"], ecrire: ["interventions"], exporter: [], gerer: [] },
};

export function can(role: Role, action: Action, category: Category): boolean {
  return ROLE_MATRIX[role][action].includes(category);
}

/** Catégories visibles par un rôle : sert à filtrer l'interface en prévisualisation. */
export function visibleCategories(role: Role): Category[] {
  return ROLE_MATRIX[role].lire;
}
