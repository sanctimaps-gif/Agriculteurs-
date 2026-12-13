import { z } from "zod";

/** Partagé client/serveur : catégories et format de résultat d'AgriVision. */
export const VISION_CATEGORIES = {
  plante: "Plante cultivée (maladie, carence, ravageur, stade)",
  adventice: "Adventice / plante sauvage",
  insecte: "Insecte ou autre animal",
  sol: "Sol (structure, couleur, érosion)",
  materiel: "Matériel agricole",
  animal: "Animal d'élevage (aspect général)",
  paysage: "Paysage / parcelle",
  autre: "Autre",
} as const;
export type VisionCategory = keyof typeof VISION_CATEGORIES;

export const VisionResult = z.object({
  observations: z.array(z.string()),
  hypotheses: z.array(z.object({
    libelle: z.string(),
    statut: z.enum(["probable", "hypothese", "indeterminable"]),
    confiance: z.enum(["faible", "moyenne", "elevee"]),
    indices: z.array(z.string()),
  })),
  qualite_image: z.string(),
  a_verifier: z.array(z.string()),
  conseil: z.string(),
  hors_sujet: z.boolean(),
});
export type VisionResult = z.infer<typeof VisionResult>;

