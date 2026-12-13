import { z } from "zod";

/**
 * Simulateur d'exploitation : toutes les valeurs numériques viennent de
 * l'utilisateur. Les modèles ne fournissent qu'une structure (lignes vides).
 */
const num = z.number().finite().min(0).max(1e9);
const id = z.string().min(1).max(64);
const label = z.string().max(120);

export const CropLine = z.object({ id, plot: label, crop: label, areaHa: num, yieldTHa: num, pricePerT: num, opCostPerHa: num, aidPerHa: num });
export const HerdLine = z.object({ id, species: label, heads: num, productPerHead: num, opCostPerHead: num });
export const Equipment = z.object({ id, name: label, purchase: num, years: z.number().int().min(1).max(50), residual: num });
export const AmountLine = z.object({ id, label, amount: num });
export const Scenario = z.object({ id, name: label, priceVar: z.number().min(-100).max(500), yieldVar: z.number().min(-100).max(500), costVar: z.number().min(-100).max(500) });

export const VirtualFarm = z.object({
  id, name: label, template: label, createdAt: z.string().max(40),
  crops: z.array(CropLine).max(200),
  herds: z.array(HerdLine).max(100),
  equipment: z.array(Equipment).max(200),
  fixedCosts: z.array(AmountLine).max(200),
  otherRevenue: z.array(AmountLine).max(200),
  scenarios: z.array(Scenario).max(50),
});
export type VirtualFarm = z.infer<typeof VirtualFarm>;
export type CropLine = z.infer<typeof CropLine>;
export type HerdLine = z.infer<typeof HerdLine>;
export type Scenario = z.infer<typeof Scenario>;

export const SimulatorExport = z.object({ format: z.literal("agriterre-simulateur"), version: z.literal(1), farms: z.array(VirtualFarm).max(50) });

export const newId = () => (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2));

const crop = (plot: string, c: string): CropLine => ({ id: newId(), plot, crop: c, areaHa: 0, yieldTHa: 0, pricePerT: 0, opCostPerHa: 0, aidPerHa: 0 });
const herd = (s: string): HerdLine => ({ id: newId(), species: s, heads: 0, productPerHead: 0, opCostPerHead: 0 });
const amount = (l: string) => ({ id: newId(), label: l, amount: 0 });

/** Modèles de structure : uniquement des intitulés, toutes les valeurs à 0. */
export const TEMPLATES: Record<string, { label: string; build: () => Pick<VirtualFarm, "crops" | "herds" | "fixedCosts" | "otherRevenue"> }> = {
  vide: { label: "Exploitation vide", build: () => ({ crops: [], herds: [], fixedCosts: [], otherRevenue: [] }) },
  "grandes-cultures": { label: "Grandes cultures", build: () => ({ crops: [crop("Parcelle 1", "Blé tendre"), crop("Parcelle 2", "Colza"), crop("Parcelle 3", "Orge")], herds: [], fixedCosts: [amount("Fermage"), amount("Assurances"), amount("Cotisations sociales")], otherRevenue: [] }) },
  "elevage-laitier": { label: "Élevage bovin laitier", build: () => ({ crops: [crop("Prairies", "Prairie temporaire"), crop("Parcelle maïs", "Maïs fourrage")], herds: [herd("Vaches laitières")], fixedCosts: [amount("Fermage"), amount("Assurances"), amount("Cotisations sociales")], otherRevenue: [] }) },
  maraichage: { label: "Maraîchage", build: () => ({ crops: [crop("Serre", "Tomate"), crop("Plein champ", "Légumes divers")], herds: [], fixedCosts: [amount("Fermage"), amount("Main-d'œuvre salariée"), amount("Assurances")], otherRevenue: [amount("Vente directe (autres produits)")] }) },
  "polyculture-elevage": { label: "Polyculture-élevage", build: () => ({ crops: [crop("Parcelle 1", "Blé tendre"), crop("Prairies", "Prairie permanente")], herds: [herd("Vaches allaitantes")], fixedCosts: [amount("Fermage"), amount("Assurances")], otherRevenue: [] }) },
};

export function createFarm(name: string, template: keyof typeof TEMPLATES): VirtualFarm {
  return { id: newId(), name, template, createdAt: new Date().toISOString(), equipment: [], scenarios: [], ...TEMPLATES[template].build() };
}

export interface Results {
  cropProduct: number; aids: number; herdProduct: number; otherRevenue: number; grossProduct: number;
  opCosts: number; grossMargin: number; depreciation: number; fixedCosts: number; result: number;
  areaHa: number; perCrop: { id: string; label: string; product: number; margin: number; marginPerHa: number | null }[];
}

export const straightLineDepreciation = (purchase: number, residual: number, years: number) => Math.max(0, purchase - residual) / Math.max(1, years);

/** Calcul déterministe ; les variations de scénario sont en pourcentage. */
export function compute(f: VirtualFarm, s?: Pick<Scenario, "priceVar" | "yieldVar" | "costVar">): Results {
  const kp = 1 + (s?.priceVar ?? 0) / 100, ky = 1 + (s?.yieldVar ?? 0) / 100, kc = 1 + (s?.costVar ?? 0) / 100;
  const perCrop = f.crops.map((c) => {
    const product = c.areaHa * c.yieldTHa * ky * c.pricePerT * kp;
    const margin = product + c.areaHa * c.aidPerHa - c.areaHa * c.opCostPerHa * kc;
    return { id: c.id, label: `${c.crop} (${c.plot})`, product, margin, marginPerHa: c.areaHa > 0 ? margin / c.areaHa : null };
  });
  const cropProduct = perCrop.reduce((a, c) => a + c.product, 0);
  const aids = f.crops.reduce((a, c) => a + c.areaHa * c.aidPerHa, 0);
  const herdProduct = f.herds.reduce((a, h) => a + h.heads * h.productPerHead * kp * ky, 0);
  const otherRevenue = f.otherRevenue.reduce((a, r) => a + r.amount, 0);
  const grossProduct = cropProduct + aids + herdProduct + otherRevenue;
  const opCosts = (f.crops.reduce((a, c) => a + c.areaHa * c.opCostPerHa, 0) + f.herds.reduce((a, h) => a + h.heads * h.opCostPerHead, 0)) * kc;
  const grossMargin = grossProduct - opCosts;
  const depreciation = f.equipment.reduce((a, e) => a + straightLineDepreciation(e.purchase, e.residual, e.years), 0);
  const fixedCosts = f.fixedCosts.reduce((a, r) => a + r.amount, 0);
  return { cropProduct, aids, herdProduct, otherRevenue, grossProduct, opCosts, grossMargin, depreciation, fixedCosts, result: grossMargin - depreciation - fixedCosts, areaHa: f.crops.reduce((a, c) => a + c.areaHa, 0), perCrop };
}

/** Liste les données manquantes (valeurs restées à 0) pour l'aide contextuelle. */
export function missingData(f: VirtualFarm): string[] {
  const out: string[] = [];
  for (const c of f.crops) {
    const miss = [c.areaHa ? null : "surface", c.yieldTHa ? null : "rendement", c.pricePerT ? null : "prix", c.opCostPerHa ? null : "charges opérationnelles"].filter(Boolean);
    if (miss.length) out.push(`${c.crop} (${c.plot}) : ${miss.join(", ")}`);
  }
  for (const h of f.herds) {
    const miss = [h.heads ? null : "effectif", h.productPerHead ? null : "produit par tête", h.opCostPerHead ? null : "charges par tête"].filter(Boolean);
    if (miss.length) out.push(`${h.species} : ${miss.join(", ")}`);
  }
  return out;
}

export function parseImport(text: string): VirtualFarm[] {
  const parsed = SimulatorExport.safeParse(JSON.parse(text));
  if (!parsed.success) throw new Error("Fichier non reconnu : ce n'est pas un export du simulateur AgriTerre (format version 1).");
  return parsed.data.farms;
}
