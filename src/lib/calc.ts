/**
 * Calculs agronomiques simples, purs et testés. Unités explicites dans les noms.
 * Ces calculs sont des aides : ils ne remplacent pas les préconisations d'un conseiller.
 */

export const UNITS = {
  surface: { m2: 1, a: 100, ha: 10_000, km2: 1_000_000 },
  masse: { kg: 1, q: 100, t: 1000 },
  volume: { L: 1, hL: 100, m3: 1000 },
} as const;

export type Grandeur = keyof typeof UNITS;

export function convert<G extends Grandeur>(g: G, value: number, from: keyof (typeof UNITS)[G], to: keyof (typeof UNITS)[G]): number {
  const u = UNITS[g] as Record<string, number>;
  return (value * u[from as string]) / u[to as string];
}

const R = 6_371_008.8; // rayon terrestre moyen (m)

/**
 * Surface d'un polygone de coordonnées GPS [lat, lon] (degrés), en m².
 * Projection équirectangulaire locale + formule du lacet : précise pour une parcelle (quelques km).
 */
export function polygonAreaM2(points: [number, number][]): number {
  if (points.length < 3) return 0;
  const lat0 = (points.reduce((s, p) => s + p[0], 0) / points.length) * (Math.PI / 180);
  const xy = points.map(([lat, lon]) => [R * (lon * Math.PI / 180) * Math.cos(lat0), R * (lat * Math.PI / 180)]);
  let sum = 0;
  for (let i = 0; i < xy.length; i++) {
    const [x1, y1] = xy[i];
    const [x2, y2] = xy[(i + 1) % xy.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

/** Surface d'un polygone en coordonnées planes (m). */
export function shoelace(points: [number, number][]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

/** Volume d'une cuve cylindrique (diamètre et hauteur en m) en litres. */
export function cylinderVolumeL(diameterM: number, heightM: number): number {
  return Math.PI * (diameterM / 2) ** 2 * heightM * 1000;
}

/** Volume d'une cuve ou fosse rectangulaire (m) en litres. */
export function boxVolumeL(lengthM: number, widthM: number, heightM: number): number {
  return lengthM * widthM * heightM * 1000;
}

/** Rendement en q/ha à partir d'une production (t) et d'une surface (ha). */
export function yieldQHa(productionT: number, surfaceHa: number): number {
  if (surfaceHa <= 0) throw new Error("La surface doit être positive.");
  return (productionT * 10) / surfaceHa;
}

/**
 * Dose de semis (kg/ha) = densité visée (grains/m²) × PMG (g) / (100 × taux de levée).
 * @param emergence taux de levée attendu entre 0 et 1
 */
export function seedRateKgHa(grainsPerM2: number, pmgG: number, emergence: number): number {
  if (emergence <= 0 || emergence > 1) throw new Error("Le taux de levée doit être compris entre 0 et 1.");
  return (grainsPerM2 * pmgG) / (100 * emergence);
}

/** Évapotranspiration de la culture : ETc = Kc × ET0 (mm). */
export function etc(kc: number, et0Mm: number): number {
  return kc * et0Mm;
}

/** Besoin d'irrigation brut (mm) = max(0, ETc − pluie efficace) / efficience. */
export function irrigationNeedMm(etcMm: number, effectiveRainMm: number, efficiency = 1): number {
  if (efficiency <= 0 || efficiency > 1) throw new Error("L'efficience doit être comprise entre 0 et 1.");
  return Math.max(0, etcMm - effectiveRainMm) / efficiency;
}

/** 1 mm sur 1 ha = 10 m³. */
export function mmToM3PerHa(mm: number): number {
  return mm * 10;
}

export interface MarginInput {
  yieldQHa: number;
  pricePerT: number;
  aidPerHa?: number;
  opCostsPerHa: number; // charges opérationnelles (semences, engrais, phyto…)
}

/** Produit brut et marge brute par hectare (€/ha). */
export function grossMargin(i: MarginInput): { productPerHa: number; marginPerHa: number } {
  const productPerHa = (i.yieldQHa / 10) * i.pricePerT + (i.aidPerHa ?? 0);
  return { productPerHa, marginPerHa: productPerHa - i.opCostsPerHa };
}

/** Scénarios de marge selon des variations relatives de prix et de rendement. */
export function marginScenarios(base: MarginInput, variations: number[] = [-0.2, -0.1, 0, 0.1, 0.2]) {
  return variations.map((v) => ({
    variation: v,
    prix: grossMargin({ ...base, pricePerT: base.pricePerT * (1 + v) }).marginPerHa,
    rendement: grossMargin({ ...base, yieldQHa: base.yieldQHa * (1 + v) }).marginPerHa,
  }));
}

/** Quantité de produit pour une dose/ha sur une surface, et volume de bouillie. */
export function sprayMix(doseLHa: number, volumeBouillieLHa: number, surfaceHa: number) {
  return { produitL: doseLHa * surfaceHa, bouillieL: volumeBouillieLHa * surfaceHa };
}

/** Quantité d'éléments apportés (kg/ha) par un engrais : dose (kg/ha) × teneur (%). */
export function nutrientSupplyKgHa(doseKgHa: number, contentPct: number): number {
  return (doseKgHa * contentPct) / 100;
}
