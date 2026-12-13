/** Catalogue des expériences du laboratoire virtuel. */
export type LabLevel = "decouverte" | "college" | "lycee" | "superieur";
export interface LabExperiment {
  slug: string;
  title: string;
  domain: "Sols" | "Plantes" | "Eau" | "Écologie" | "Biologie animale";
  levels: LabLevel[];
  summary: string;
  /** Rubriques AgriTerre liées (identifiants de sections) */
  related: string[];
  /** Expérience reliée à une autre (connexion inter-modules) */
  feeds?: string;
  /** Identifiant du quiz enregistré dans la progression locale */
  quizId: string;
}

export const LEVEL_LABEL: Record<LabLevel, string> = { decouverte: "Découverte", college: "Collège", lycee: "Lycée", superieur: "Supérieur" };

export const LAB_EXPERIMENTS: LabExperiment[] = [
  { slug: "texture-du-sol", title: "Texture du sol et réserve utile", domain: "Sols", levels: ["college", "lycee", "superieur"], summary: "Faites varier sable, argile et matière organique : observez la classe texturale et l'eau que le sol peut retenir.", related: ["sols", "eau"], feeds: "bilan-hydrique", quizId: "texture-reserve-utile" },
  { slug: "degres-jours", title: "Températures et développement des cultures", domain: "Plantes", levels: ["lycee", "superieur"], summary: "Calculez les degrés-jours cumulés à partir de températures mesurées (réanalyse) ou saisies.", related: ["cultures", "environnement", "meteo"], quizId: "degres-jours" },
  { slug: "bilan-hydrique", title: "Bilan hydrique d'une culture", domain: "Eau", levels: ["lycee", "superieur"], summary: "Pluie, évapotranspiration, réserve utile : simulez le remplissage du sol et les jours de stress.", related: ["eau", "sols", "meteo"], quizId: "bilan-hydrique" },
  { slug: "proies-predateurs", title: "Ravageurs et auxiliaires", domain: "Écologie", levels: ["college", "lycee", "superieur"], summary: "Le modèle classique de Lotka-Volterra appliqué à la régulation naturelle.", related: ["environnement", "sciences"], quizId: "proies-predateurs" },
  { slug: "digestion-animale", title: "Digestion : ruminant et monogastrique", domain: "Biologie animale", levels: ["decouverte", "college", "lycee"], summary: "Explorez les étapes du tube digestif d'une vache et d'un porc.", related: ["elevage", "sciences"], quizId: "digestion-animale" },
];

export function getExperiment(slug: string) {
  return LAB_EXPERIMENTS.find((e) => e.slug === slug);
}
