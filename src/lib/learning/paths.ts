/**
 * Parcours d'apprentissage construits uniquement à partir des pages existantes
 * d'AgriTerre (fiches, articles, expériences du Lab, dossiers de débat).
 */
export type StepKind = "lecture" | "experience" | "debat" | "outil" | "donnees";
export interface PathStep { kind: StepKind; title: string; href: string; quizId?: string }
export interface LearningPath { id: string; title: string; level: "decouverte" | "approfondissement"; interests: string[]; objectives: string[]; steps: PathStep[] }

export const STEP_LABEL: Record<StepKind, string> = { lecture: "Lecture", experience: "Expérience", debat: "Dossier", outil: "Outil", donnees: "Données" };

export const INTERESTS = { cultures: "Cultures", elevage: "Élevage", sols: "Sols et eau", environnement: "Environnement", bio: "Agriculture biologique", monde: "Europe et monde", economie: "Économie", metiers: "Métiers et formations", sciences: "Sciences et recherche" } as const;
export type Interest = keyof typeof INTERESTS;

export const PATHS: LearningPath[] = [
  { id: "decouverte", title: "Découvrir l'agriculture", level: "decouverte", interests: ["cultures", "elevage", "metiers"], objectives: ["Connaître les grandes productions", "Situer l'agriculture française", "Lire un chiffre sourcé"], steps: [
    { kind: "lecture", title: "Découvrir l'agriculture", href: "/decouvrir" }, { kind: "lecture", title: "L'agriculture en France", href: "/france" },
    { kind: "donnees", title: "L'agriculture en chiffres", href: "/chiffres" }, { kind: "experience", title: "Digestion : ruminant et monogastrique", href: "/lab/digestion-animale", quizId: "digestion-animale" },
    { kind: "outil", title: "Calendrier agricole", href: "/calendrier" } ] },
  { id: "sols-eau", title: "Sols et eau", level: "approfondissement", interests: ["sols", "environnement"], objectives: ["Comprendre texture et réserve utile", "Construire un bilan hydrique", "Relier sol, eau et rendement"], steps: [
    { kind: "lecture", title: "Sols et agronomie", href: "/sols" }, { kind: "experience", title: "Texture du sol et réserve utile", href: "/lab/texture-du-sol", quizId: "texture-reserve-utile" },
    { kind: "lecture", title: "L'eau en agriculture", href: "/eau" }, { kind: "experience", title: "Bilan hydrique d'une culture", href: "/lab/bilan-hydrique", quizId: "bilan-hydrique" },
    { kind: "outil", title: "Météo agricole", href: "/meteo" } ] },
  { id: "cultures", title: "Les cultures végétales", level: "approfondissement", interests: ["cultures"], objectives: ["Connaître le cycle des grandes cultures", "Utiliser les degrés-jours", "Lire un calendrier cultural"], steps: [
    { kind: "lecture", title: "Fiches cultures", href: "/encyclopedie/cultures" }, { kind: "lecture", title: "Le blé tendre", href: "/encyclopedie/cultures/ble-tendre" },
    { kind: "experience", title: "Températures et développement", href: "/lab/degres-jours", quizId: "degres-jours" }, { kind: "outil", title: "Calendrier agricole", href: "/calendrier" } ] },
  { id: "elevage", title: "L'élevage", level: "decouverte", interests: ["elevage"], objectives: ["Connaître les principales espèces", "Comprendre la digestion des ruminants"], steps: [
    { kind: "lecture", title: "Fiches élevage", href: "/encyclopedie/elevage" }, { kind: "lecture", title: "Les bovins", href: "/encyclopedie/elevage/bovins" },
    { kind: "experience", title: "Digestion : ruminant et monogastrique", href: "/lab/digestion-animale", quizId: "digestion-animale" } ] },
  { id: "environnement", title: "Agriculture et environnement", level: "approfondissement", interests: ["environnement", "sciences"], objectives: ["Comprendre la régulation naturelle", "Distinguer résultats scientifiques et débats"], steps: [
    { kind: "lecture", title: "Environnement", href: "/environnement" }, { kind: "experience", title: "Ravageurs et auxiliaires", href: "/lab/proies-predateurs", quizId: "proies-predateurs" },
    { kind: "debat", title: "Bio et conventionnel", href: "/debats/bio-conventionnel", quizId: "debat-bio-conventionnel" } ] },
  { id: "bio", title: "L'agriculture biologique", level: "decouverte", interests: ["bio"], objectives: ["Connaître le cadre de l'agriculture biologique", "Lire les méta-analyses avec leurs limites"], steps: [
    { kind: "lecture", title: "AgriBio", href: "/bio" }, { kind: "lecture", title: "Bio et conventionnel : les études", href: "/comparateurs/bio-conventionnel" },
    { kind: "debat", title: "Dossier de débat", href: "/debats/bio-conventionnel", quizId: "debat-bio-conventionnel" } ] },
  { id: "monde", title: "L'agriculture en Europe et dans le monde", level: "approfondissement", interests: ["monde", "economie"], objectives: ["Comparer des pays avec des données comparables", "Connaître les institutions européennes et internationales"], steps: [
    { kind: "lecture", title: "Europe", href: "/europe" }, { kind: "lecture", title: "Monde", href: "/monde" },
    { kind: "donnees", title: "Observatoire", href: "/observatoire" }, { kind: "outil", title: "Comparateur de pays", href: "/comparateurs" } ] },
  { id: "economie", title: "Économie d'une exploitation", level: "approfondissement", interests: ["economie"], objectives: ["Comprendre produit brut, marge brute et amortissements", "Comparer des scénarios sans promesse de rentabilité"], steps: [
    { kind: "outil", title: "Simulateur d'exploitation", href: "/simulateur" }, { kind: "outil", title: "Calculateurs", href: "/outils" }, { kind: "donnees", title: "En direct", href: "/en-direct" } ] },
  { id: "metiers", title: "Métiers et formations", level: "decouverte", interests: ["metiers"], objectives: ["Découvrir les métiers", "Trouver les formations sur les sources officielles"], steps: [
    { kind: "lecture", title: "AgriOrientation", href: "/orientation" }, { kind: "lecture", title: "Institutions", href: "/institutions" }, { kind: "lecture", title: "Organisations agricoles", href: "/organisations" } ] },
  { id: "sciences", title: "Sciences et débats", level: "approfondissement", interests: ["sciences"], objectives: ["Lire une synthèse scientifique", "Distinguer loi, proposition et débat"], steps: [
    { kind: "lecture", title: "Sciences agronomiques", href: "/sciences" }, { kind: "debat", title: "OGM et NGT", href: "/debats/ogm-ngt", quizId: "debat-ogm-ngt" }, { kind: "lecture", title: "Bibliothèque des sources", href: "/bibliotheque" } ] },
];

export interface LearningProfile { level: "decouverte" | "approfondissement" | ""; interests: Interest[]; goal: string; minutesPerWeek: number | null }
export const EMPTY_PROFILE: LearningProfile = { level: "", interests: [], goal: "", minutesPerWeek: null };

/** Étape faite : page visitée (historique local) ou quiz enregistré, ou cochée par l'utilisateur. */
export function stepDone(step: PathStep, visited: Set<string>, quizzes: Record<string, { quiz?: number }>, manual: Set<string>) {
  if (step.quizId) return !!quizzes[step.quizId] || manual.has(step.href);
  return visited.has(step.href) || manual.has(step.href);
}

export function pathProgress(p: LearningPath, visited: Set<string>, quizzes: Record<string, { quiz?: number }>, manual: Set<string>) {
  const done = p.steps.filter((s) => stepDone(s, visited, quizzes, manual)).length;
  return { done, total: p.steps.length, started: done > 0, finished: done === p.steps.length };
}

export function recommend(profile: LearningProfile): LearningPath[] {
  if (!profile.interests.length && !profile.level) return [];
  return PATHS.map((p) => ({ p, score: p.interests.filter((i) => profile.interests.includes(i as Interest)).length * 2 + (p.level === profile.level ? 1 : 0) }))
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.p.interests.length - b.p.interests.length).map((x) => x.p);
}
