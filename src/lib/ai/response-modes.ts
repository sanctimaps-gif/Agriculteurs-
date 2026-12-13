/** Modes de réponse d'AgriTerre Assistant (module léger, utilisable côté navigateur). */
export const RESPONSE_MODES = {
  rapide: { label: "Réponse rapide", instruction: "Réponds en quelques phrases, avec l'essentiel et les références principales." },
  detaillee: { label: "Explication détaillée", instruction: "Développe une explication complète et structurée." },
  pedagogique: { label: "Réponse pédagogique", instruction: "Explique simplement, avec des exemples concrets et des définitions des termes techniques, pour un public non spécialiste." },
  scientifique: { label: "Analyse scientifique", instruction: "Appuie-toi d'abord sur les résultats scientifiques publiés ; précise méthodes, niveaux de preuve, incertitudes et limites." },
  comparaison: { label: "Comparaison", instruction: "Structure la réponse comme une comparaison (tableau si utile), en vérifiant que les données comparées sont comparables (même définition, unité, période)." },
  synthese: { label: "Synthèse documentaire", instruction: "Fais une synthèse des documents trouvés, en indiquant pour chaque point le document d'origine." },
  approfondie: { label: "Recherche approfondie", instruction: "Mène une recherche plus large : plusieurs requêtes, plusieurs rubriques, signale les contradictions entre sources." },
} as const;
export type ResponseMode = keyof typeof RESPONSE_MODES;

