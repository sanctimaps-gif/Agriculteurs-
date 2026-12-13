/**
 * Modèles du laboratoire virtuel. Fonctions pures, testées, documentées.
 * Ce sont des SIMULATIONS PÉDAGOGIQUES : elles ne remplacent ni une analyse de sol,
 * ni une prévision agronomique.
 */

export interface ModelCard {
  id: string;
  name: string;
  variables: { code: string; label: string; unit: string }[];
  hypotheses: string[];
  equations: string[];
  sources: { citation: string; url?: string }[];
  limits: string[];
  validity: string;
  precision: "pédagogique" | "semi-quantitatif" | "modèle publié";
}

// ---------------------------------------------------------------- Texture USDA
export type UsdaClass =
  | "sable" | "sable loameux" | "loam sableux" | "loam" | "loam limoneux" | "limon"
  | "loam sablo-argileux" | "loam argileux" | "loam limono-argileux" | "argile sableuse" | "argile limoneuse" | "argile";

/** Classe texturale du triangle USDA (pourcentages de sable, limon, argile ; somme = 100). */
export function usdaTexture(sand: number, silt: number, clay: number): UsdaClass {
  if (Math.abs(sand + silt + clay - 100) > 0.5) throw new Error("La somme sable + limon + argile doit faire 100 %.");
  const S = sand, Si = silt, C = clay;
  if (Si + 1.5 * C < 15) return "sable";
  if (Si + 1.5 * C >= 15 && Si + 2 * C < 30) return "sable loameux";
  if ((C >= 7 && C < 20 && S > 52 && Si + 2 * C >= 30) || (C < 7 && Si < 50 && Si + 2 * C >= 30)) return "loam sableux";
  if (C >= 7 && C < 27 && Si >= 28 && Si < 50 && S <= 52) return "loam";
  if ((Si >= 50 && C >= 12 && C < 27) || (Si >= 50 && Si < 80 && C < 12)) return "loam limoneux";
  if (Si >= 80 && C < 12) return "limon";
  if (C >= 20 && C < 35 && Si < 28 && S > 45) return "loam sablo-argileux";
  if (C >= 27 && C < 40 && S > 20 && S <= 45) return "loam argileux";
  if (C >= 27 && C < 40 && S <= 20) return "loam limono-argileux";
  if (C >= 35 && S > 45) return "argile sableuse";
  if (C >= 40 && Si >= 40) return "argile limoneuse";
  return "argile";
}

/**
 * Teneurs en eau volumiques estimées par les fonctions de pédotransfert de Saxton & Rawls (2006).
 * S et C en fraction (0–1), MO en % massique. Résultats en m³/m³.
 */
export function saxtonRawls(sandPct: number, clayPct: number, omPct: number) {
  const S = sandPct / 100, C = clayPct / 100, OM = omPct;
  const t1500 = -0.024 * S + 0.487 * C + 0.006 * OM + 0.005 * (S * OM) - 0.013 * (C * OM) + 0.068 * (S * C) + 0.031;
  const wp = t1500 + (0.14 * t1500 - 0.02);
  const t33 = -0.251 * S + 0.195 * C + 0.011 * OM + 0.006 * (S * OM) - 0.027 * (C * OM) + 0.452 * (S * C) + 0.299;
  const fc = t33 + (1.283 * t33 * t33 - 0.374 * t33 - 0.015);
  return { wiltingPoint: wp, fieldCapacity: fc, availableWater: Math.max(0, fc - wp) };
}

/** Réserve utile (mm) = eau disponible (m³/m³) × profondeur enracinée (mm) × (1 − cailloux). */
export function reserveUtileMm(availableWater: number, depthCm: number, stonesPct = 0) {
  return availableWater * depthCm * 10 * (1 - stonesPct / 100);
}

export const SOIL_MODEL: ModelCard = {
  id: "texture-reserve-utile",
  name: "Texture (triangle USDA) et réserve utile (Saxton & Rawls 2006)",
  variables: [
    { code: "sable", label: "Sable (0,05–2 mm)", unit: "%" },
    { code: "limon", label: "Limon (0,002–0,05 mm)", unit: "%" },
    { code: "argile", label: "Argile (< 0,002 mm)", unit: "%" },
    { code: "mo", label: "Matière organique", unit: "% massique" },
    { code: "profondeur", label: "Profondeur enracinée", unit: "cm" },
    { code: "cailloux", label: "Éléments grossiers", unit: "% du volume" },
  ],
  hypotheses: [
    "Sol homogène sur toute la profondeur considérée.",
    "Capacité au champ assimilée à la teneur en eau à −33 kPa, point de flétrissement à −1 500 kPa.",
    "Densité apparente « normale » (pas de correction de tassement ni de salinité).",
  ],
  equations: [
    "θ1500t = −0,024 S + 0,487 C + 0,006 MO + 0,005 S·MO − 0,013 C·MO + 0,068 S·C + 0,031 ; θ1500 = θ1500t + (0,14 θ1500t − 0,02)",
    "θ33t = −0,251 S + 0,195 C + 0,011 MO + 0,006 S·MO − 0,027 C·MO + 0,452 S·C + 0,299 ; θ33 = θ33t + (1,283 θ33t² − 0,374 θ33t − 0,015)",
    "Eau disponible = θ33 − θ1500 ; RU (mm) = eau disponible × profondeur (mm) × (1 − cailloux)",
    "Classe texturale : règles du triangle USDA (limites des 12 classes).",
  ],
  sources: [
    { citation: "Saxton K. E., Rawls W. J. (2006). Soil Water Characteristic Estimates by Texture and Organic Matter for Hydrologic Solutions. Soil Science Society of America Journal 70: 1569–1578.", url: "https://doi.org/10.2136/sssaj2005.0117" },
    { citation: "Soil Science Division Staff (2017). Soil Survey Manual. USDA Handbook 18 (triangle des textures)." },
  ],
  limits: [
    "Équations statistiques établies sur des sols des États-Unis : erreur typique de plusieurs points de teneur en eau.",
    "La France utilise souvent d'autres triangles (GEPPA, Aisne) : les noms de classes diffèrent.",
    "Ne remplace pas une analyse granulométrique ni une mesure de réserve utile au champ.",
  ],
  validity: "Argile ≤ 60 % et matière organique ≤ 8 % (domaine d'ajustement indiqué par les auteurs).",
  precision: "modèle publié",
};

// ---------------------------------------------------------------- Degrés-jours
export function growingDegreeDays(tmax: number[], tmin: number[], base: number, cap?: number): number[] {
  const out: number[] = [];
  let sum = 0;
  for (let i = 0; i < tmax.length; i++) {
    const hi = cap !== undefined ? Math.min(tmax[i], cap) : tmax[i];
    const lo = cap !== undefined ? Math.min(tmin[i], cap) : tmin[i];
    sum += Math.max(0, (hi + lo) / 2 - base);
    out.push(sum);
  }
  return out;
}

export const GDD_MODEL: ModelCard = {
  id: "degres-jours",
  name: "Somme de températures (degrés-jours de croissance)",
  variables: [
    { code: "tbase", label: "Température de base de l'espèce", unit: "°C" },
    { code: "tplafond", label: "Température plafond (facultative)", unit: "°C" },
    { code: "tmax/tmin", label: "Températures maximale et minimale journalières", unit: "°C" },
  ],
  hypotheses: [
    "Le développement de la plante est proportionnel à la chaleur reçue au-dessus d'une température de base.",
    "Méthode de la moyenne journalière : (Tmax + Tmin) / 2.",
    "Températures de réanalyse sur une maille de plusieurs kilomètres, pas celles de la parcelle.",
  ],
  equations: ["DJ(jour) = max(0 ; (Tmax + Tmin) / 2 − Tbase) ; somme cumulée depuis la date de départ", "Option : Tmax et Tmin plafonnées à Tplafond"],
  sources: [
    { citation: "McMaster G. S., Wilhelm W. W. (1997). Growing degree-days: one equation, two interpretations. Agricultural and Forest Meteorology 87: 291–300.", url: "https://doi.org/10.1016/S0168-1923(97)00027-0" },
    { citation: "Données météorologiques : Open-Meteo, API historique (réanalyses ERA5 / ERA5-Land, Copernicus).", url: "https://open-meteo.com/en/docs/historical-weather-api" },
  ],
  limits: [
    "Les besoins en degrés-jours d'un stade dépendent de l'espèce et de la variété : consulter les références des instituts techniques.",
    "Ne tient compte ni de la photopériode, ni de la vernalisation, ni du stress hydrique.",
  ],
  validity: "Comparaison de saisons et compréhension du principe ; pas de prévision de stade.",
  precision: "semi-quantitatif",
};

// ---------------------------------------------------------------- Bilan hydrique
export interface WaterDay { p: number; et0: number }
export interface WaterStep { reserve: number; etc: number; eta: number; drainage: number; stress: boolean }

/**
 * Bilan hydrique « réservoir » journalier inspiré de FAO-56.
 * ETc = Kc × ET0 ; si la réserve passe sous la RFU (fraction p de la RU), l'ETR est réduite
 * proportionnellement (coefficient de stress Ks).
 */
export function waterBalance(days: WaterDay[], ru: number, kc: number, p = 0.5, start = ru): WaterStep[] {
  const raw = (1 - p) * ru; // seuil sous lequel la plante est en stress
  let r = Math.min(start, ru);
  return days.map(({ p: rain, et0 }) => {
    const etc = kc * et0;
    const ks = r >= raw || raw === 0 ? 1 : Math.max(0, r / raw);
    const eta = Math.min(r + rain, etc * ks);
    let next = r + rain - eta;
    let drainage = 0;
    if (next > ru) {
      drainage = next - ru;
      next = ru;
    }
    r = Math.max(0, next);
    return { reserve: r, etc, eta, drainage, stress: ks < 1 };
  });
}

export const WATER_MODEL: ModelCard = {
  id: "bilan-hydrique",
  name: "Bilan hydrique du sol (réservoir, d'après FAO-56)",
  variables: [
    { code: "ru", label: "Réserve utile", unit: "mm" },
    { code: "kc", label: "Coefficient cultural", unit: "—" },
    { code: "p", label: "Fraction facilement utilisable (p)", unit: "—" },
    { code: "pluie/et0", label: "Pluie et évapotranspiration de référence journalières", unit: "mm" },
  ],
  hypotheses: [
    "Le sol est un réservoir unique ; l'eau au-delà de la RU draine en profondeur le jour même.",
    "Pas de ruissellement, pas de remontées capillaires, pas d'irrigation sauf si ajoutée dans la pluie.",
    "Kc constant sur la période (en réalité il varie avec le stade).",
  ],
  equations: [
    "ETc = Kc × ET0",
    "RFU = p × RU ; Ks = 1 si R ≥ RU − RFU, sinon Ks = R / (RU − RFU)",
    "ETR = min(R + P ; Ks × ETc) ; R(j) = min(RU ; R(j−1) + P − ETR) ; drainage = excédent",
  ],
  sources: [
    { citation: "Allen R. G., Pereira L. S., Raes D., Smith M. (1998). Crop evapotranspiration — Guidelines for computing crop water requirements. FAO Irrigation and Drainage Paper 56.", url: "https://www.fao.org/4/x0490e/x0490e00.htm" },
    { citation: "Données : Open-Meteo, API historique (précipitations, ET0 FAO, réanalyses ERA5).", url: "https://open-meteo.com/en/docs/historical-weather-api" },
  ],
  limits: ["Modèle simplifié : ne remplace pas un outil de pilotage de l'irrigation ni des sondes tensiométriques.", "La pluie de réanalyse peut différer fortement de celle tombée sur la parcelle."],
  validity: "Compréhension des mécanismes (stress, drainage) et comparaison de saisons.",
  precision: "semi-quantitatif",
};

// ---------------------------------------------------------------- Proies-prédateurs
export function lotkaVolterra(opts: { prey0: number; pred0: number; a: number; b: number; c: number; d: number; days: number; dt?: number }) {
  const dt = opts.dt ?? 0.05;
  let x = opts.prey0, y = opts.pred0;
  const out: { t: number; prey: number; pred: number }[] = [{ t: 0, prey: x, pred: y }];
  const steps = Math.round(opts.days / dt);
  const f = (X: number, Y: number) => [opts.a * X - opts.b * X * Y, opts.c * X * Y - opts.d * Y];
  for (let i = 1; i <= steps; i++) {
    // Runge-Kutta d'ordre 4 (stable pour ce système)
    const [k1x, k1y] = f(x, y);
    const [k2x, k2y] = f(x + (dt / 2) * k1x, y + (dt / 2) * k1y);
    const [k3x, k3y] = f(x + (dt / 2) * k2x, y + (dt / 2) * k2y);
    const [k4x, k4y] = f(x + dt * k3x, y + dt * k3y);
    x = Math.max(0, x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x));
    y = Math.max(0, y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y));
    if (i % Math.round(1 / dt) === 0) out.push({ t: i * dt, prey: x, pred: y });
  }
  return out;
}

export const ECO_MODEL: ModelCard = {
  id: "proies-predateurs",
  name: "Proies et prédateurs (modèle de Lotka-Volterra)",
  variables: [
    { code: "x", label: "Proies (ex. pucerons)", unit: "individus (unités arbitraires)" },
    { code: "y", label: "Prédateurs (ex. coccinelles)", unit: "individus (unités arbitraires)" },
    { code: "a, b, c, d", label: "Croissance des proies, prédation, conversion, mortalité des prédateurs", unit: "par jour" },
  ],
  hypotheses: ["Les proies croissent sans limite en l'absence de prédateurs.", "Les prédateurs ne se nourrissent que de cette proie.", "Milieu homogène, pas d'immigration ni de traitement."],
  equations: ["dx/dt = a·x − b·x·y", "dy/dt = c·x·y − d·y", "Résolution numérique : Runge-Kutta d'ordre 4, pas de 0,05 jour"],
  sources: [
    { citation: "Lotka A. J. (1925). Elements of Physical Biology. Williams & Wilkins." },
    { citation: "Volterra V. (1926). Fluctuations in the abundance of a species considered mathematically. Nature 118: 558–560.", url: "https://doi.org/10.1038/118558a0" },
  ],
  limits: ["Modèle qualitatif : les paramètres sont arbitraires et ne correspondent à aucune espèce mesurée.", "Les cycles réels sont amortis par de nombreux facteurs (climat, autres prédateurs, habitats)."],
  validity: "Illustration du principe de régulation naturelle et des cycles proies-prédateurs.",
  precision: "pédagogique",
};

export const LAB_MODELS = [SOIL_MODEL, GDD_MODEL, WATER_MODEL, ECO_MODEL];
