import type { BaseRecord } from "./model";
import { list, type Workspace } from "./store";

/**
 * Calculs de l'espace professionnel. Chaque calcul est une fonction pure testée ; l'interface
 * affiche la formule, les unités, les données utilisées et les limites.
 */

// ---------------------------------------------------------------- géométrie
export type LngLat = [number, number];
const R = 6378137; // rayon équatorial WGS84 (m), même convention que Leaflet et Turf
const rad = (d: number) => (d * Math.PI) / 180;

/** Aire d'un anneau (m²) sur la sphère — formule de Chamberlain & Duquette (2007). */
export function ringAreaM2(ring: LngLat[]): number {
  const n = ring.length;
  if (n < 3) return 0;
  let total = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[(i + 1) % n];
    total += rad(x2 - x1) * (2 + Math.sin(rad(y1)) + Math.sin(rad(y2)));
  }
  return Math.abs((total * R * R) / 2);
}

/** Aire d'un polygone GeoJSON (anneau extérieur moins les trous), en hectares. */
export function polygonAreaHa(rings: LngLat[][]): number {
  if (!rings.length) return 0;
  const outer = ringAreaM2(rings[0]);
  const holes = rings.slice(1).reduce((s, r) => s + ringAreaM2(r), 0);
  return Math.max(0, outer - holes) / 10000;
}

export function round(n: number, d = 2) {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}

// ---------------------------------------------------------------- outils agronomiques
/** Dose de semis (kg/ha) = densité visée (grains/m²) × PMG (g) ÷ 100 ÷ taux de levée attendu. */
export function seedingRateKgHa(grainsPerM2: number, tgwG: number, emergence = 1): number {
  if (grainsPerM2 < 0 || tgwG <= 0 || emergence <= 0 || emergence > 1) throw new RangeError("Paramètres hors bornes");
  return (grainsPerM2 * tgwG) / 100 / emergence;
}

/** Quantité de produit (kg/ha) pour apporter N unités/ha d'un élément titrant t % : N ÷ (t/100). */
export function fertilizerProductKgHa(unitsPerHa: number, contentPct: number): number {
  if (contentPct <= 0 || contentPct > 100 || unitsPerHa < 0) throw new RangeError("Paramètres hors bornes");
  return unitsPerHa / (contentPct / 100);
}

/** 1 mm d'eau sur 1 ha = 10 m³. */
export const mmToM3 = (mm: number, ha: number) => mm * ha * 10;
export const m3ToMm = (m3: number, ha: number) => (ha > 0 ? m3 / ha / 10 : NaN);

/** Annuité constante d'un emprunt : A = C·r ÷ (1 − (1+r)^−n). Taux annuel en %. */
export function annuity(capital: number, ratePct: number, years: number): number {
  if (years <= 0) throw new RangeError("Durée invalide");
  const r = ratePct / 100;
  return r === 0 ? capital / years : (capital * r) / (1 - (1 + r) ** -years);
}

// ---------------------------------------------------------------- stocks
export interface StockLevel {
  item: BaseRecord;
  quantity: number;
  /** Date du dernier inventaire physique, s'il existe */
  countedAt?: string;
  low: boolean;
  lastMove?: string;
}

/**
 * Stock théorique : dernier inventaire compté (s'il existe), puis entrées − sorties postérieures.
 * Les sorties liées aux interventions et les entrées liées aux récoltes sont des mouvements
 * créés après confirmation de l'utilisateur (jamais en silence).
 */
export function stockLevels(ws: Workspace): StockLevel[] {
  const moves = list(ws, "movements").slice().sort((a, b) => String(a.date).localeCompare(String(b.date)) || a.createdAt.localeCompare(b.createdAt));
  return list(ws, "inventory").map((item) => {
    let q = 0;
    let countedAt: string | undefined;
    let lastMove: string | undefined;
    for (const m of moves) {
      if (m.itemId !== item.id) continue;
      const v = Number(m.quantity) || 0;
      if (m.kind === "inventaire") { q = v; countedAt = String(m.date); }
      else q += m.kind === "entree" ? v : -v;
      lastMove = String(m.date);
    }
    const min = typeof item.minQty === "number" ? item.minQty : undefined;
    return { item, quantity: round(q, 3), countedAt, lastMove, low: min !== undefined && q <= min };
  });
}

/** Écart entre le stock théorique juste avant un inventaire et la quantité comptée. */
export function inventoryGap(ws: Workspace, itemId: string, countedQty: number): number {
  const lvl = stockLevels(ws).find((s) => s.item.id === itemId);
  return round(countedQty - (lvl?.quantity ?? 0), 3);
}

// ---------------------------------------------------------------- récoltes et rendements
const TO_T: Record<string, number> = { t: 1, q: 0.1, kg: 0.001 };

export interface YieldResult {
  harvest: BaseRecord;
  areaHa?: number;
  yieldPerHa?: number;
  unit: string;
  nature: string;
  missing?: string;
}

/** Rendement = quantité ÷ surface récoltée (à défaut surface de la culture, puis de la parcelle). */
export function harvestYield(ws: Workspace, h: BaseRecord): YieldResult {
  const crop = h.cropId ? ws.data.crops.find((c) => c.id === h.cropId) : undefined;
  const plot = ws.data.plots.find((p) => p.id === h.plotId);
  const area = (h.areaHa as number | undefined) ?? (crop?.areaHa as number | undefined) ?? (plot?.areaHa as number | undefined);
  const unit = String(h.unit);
  if (!area) return { harvest: h, unit, nature: String(h.nature), missing: "surface récoltée non renseignée" };
  return { harvest: h, areaHa: area, yieldPerHa: round(Number(h.quantity) / area, 2), unit: `${unit}/ha`, nature: String(h.nature) };
}

/** Production totale en tonnes par clé (culture, parcelle ou campagne), séparée par nature de donnée. */
export function productionBy(ws: Workspace, key: (h: BaseRecord) => string): Record<string, Record<string, number>> {
  const out: Record<string, Record<string, number>> = {};
  for (const h of list(ws, "harvests")) {
    const f = TO_T[String(h.unit)];
    if (f === undefined) continue; // unités non massiques (hl, bottes…) : non additionnées
    const k = key(h);
    out[k] ??= {};
    out[k][String(h.nature)] = round((out[k][String(h.nature)] ?? 0) + Number(h.quantity) * f, 3);
  }
  return out;
}

// ---------------------------------------------------------------- économie
export interface Totals { reel: number; estime: number; prevision: number }
const zero = (): Totals => ({ reel: 0, estime: 0, prevision: 0 });

function sumBy(rs: BaseRecord[], pred: (r: BaseRecord) => boolean): Totals {
  const t = zero();
  for (const r of rs) if (pred(r)) t[(r.nature as keyof Totals) ?? "reel"] += Number(r.amount) || 0;
  return { reel: round(t.reel), estime: round(t.estime), prevision: round(t.prevision) };
}

export interface CropEconomics {
  crop: BaseRecord;
  areaHa?: number;
  expenses: Totals;
  revenues: Totals;
  /** Marge brute calculée sur les montants réels uniquement */
  marginReal: number;
  /** Marge incluant estimations et prévisions (affichée séparément) */
  marginWithEstimates: number;
  costPerHaReal?: number;
}

export function cropEconomics(ws: Workspace, campaignId?: string): CropEconomics[] {
  const exp = list(ws, "expenses");
  const rev = list(ws, "revenues");
  return list(ws, "crops")
    .filter((c) => !campaignId || c.campaignId === campaignId)
    .map((crop) => {
      const plot = ws.data.plots.find((p) => p.id === crop.plotId);
      const areaHa = (crop.areaHa as number | undefined) ?? (plot?.areaHa as number | undefined);
      const e = sumBy(exp, (r) => r.cropId === crop.id);
      const v = sumBy(rev, (r) => r.cropId === crop.id);
      return {
        crop, areaHa, expenses: e, revenues: v,
        marginReal: round(v.reel - e.reel),
        marginWithEstimates: round(v.reel + v.estime + v.prevision - (e.reel + e.estime + e.prevision)),
        costPerHaReal: areaHa ? round(e.reel / areaHa) : undefined,
      };
    });
}

export function campaignTotals(ws: Workspace, campaignId?: string) {
  const pred = (r: BaseRecord) => !campaignId || r.campaignId === campaignId || (!r.campaignId && inCampaign(ws, campaignId, String(r.date)));
  const expenses = sumBy(list(ws, "expenses"), pred);
  const revenues = sumBy(list(ws, "revenues"), pred);
  return { expenses, revenues, balanceReal: round(revenues.reel - expenses.reel) };
}

function inCampaign(ws: Workspace, campaignId: string, date: string) {
  const c = ws.data.campaigns.find((x) => x.id === campaignId);
  return !!c && date >= String(c.start) && date <= String(c.end);
}

export function expensesByCategory(ws: Workspace, campaignId?: string): { category: string; amount: number }[] {
  const m = new Map<string, number>();
  for (const e of list(ws, "expenses")) {
    if (campaignId && e.campaignId !== campaignId && !(!e.campaignId && inCampaign(ws, campaignId, String(e.date)))) continue;
    if (e.nature !== "reel") continue;
    m.set(String(e.category), round((m.get(String(e.category)) ?? 0) + Number(e.amount)));
  }
  return [...m.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

// ---------------------------------------------------------------- élevage
/** Effectif : animaux présents enregistrés individuellement, sinon effectif déclaré du lot. */
export function headCount(ws: Workspace, groupId: string): { count: number; source: "animaux" | "declare" | "inconnu" } {
  const animals = list(ws, "animals").filter((a) => a.groupId === groupId);
  if (animals.length) return { count: animals.filter((a) => (a.status ?? "present") === "present").length, source: "animaux" };
  const g = ws.data.groups.find((x) => x.id === groupId);
  return typeof g?.headCount === "number" ? { count: g.headCount, source: "declare" } : { count: 0, source: "inconnu" };
}

// ---------------------------------------------------------------- eau
export interface IrrigationTotals { volumeM3: number; estimatedFromDepth: number; records: number; missingArea: number }

/** Volume total : volumes saisis, index de compteur, ou lame × surface (signalé comme calculé). */
export function irrigationTotals(ws: Workspace, filter: (r: BaseRecord) => boolean = () => true): IrrigationTotals {
  let volume = 0, fromDepth = 0, n = 0, missing = 0;
  for (const r of list(ws, "irrigation").filter(filter)) {
    n++;
    if (typeof r.volumeM3 === "number") volume += r.volumeM3;
    else if (typeof r.meterStart === "number" && typeof r.meterEnd === "number" && r.meterEnd >= r.meterStart) volume += r.meterEnd - r.meterStart;
    else if (typeof r.depthMm === "number") {
      const plot = ws.data.plots.find((p) => p.id === r.plotId);
      if (typeof plot?.areaHa === "number") { const v = mmToM3(r.depthMm, plot.areaHa); volume += v; fromDepth += v; }
      else missing++;
    }
  }
  return { volumeM3: round(volume, 1), estimatedFromDepth: round(fromDepth, 1), records: n, missingArea: missing };
}

// ---------------------------------------------------------------- rotations
export interface RotationReview {
  years: number;
  distinctCrops: number;
  repeats: { crop: string; years: number[] }[];
  consecutive: { crop: string; from: number }[];
  legumes: number;
  covers: number;
}

const LEGUMES = ["pois", "féverole", "feverole", "soja", "luzerne", "lentille", "trèfle", "trefle", "haricot", "lupin", "vesce", "pois chiche"];
const norm = (s: string) => s.trim().toLowerCase();

/**
 * Lecture d'une succession : diversité, retours rapprochés, cultures consécutives, légumineuses.
 * Il ne s'agit pas d'un jugement agronomique : ce sont des points à examiner avec un conseiller.
 */
export function reviewRotation(sequence: string[]): RotationReview {
  const seq = sequence.map(norm).filter(Boolean);
  const pos = new Map<string, number[]>();
  seq.forEach((c, i) => pos.set(c, [...(pos.get(c) ?? []), i + 1]));
  const consecutive: { crop: string; from: number }[] = [];
  for (let i = 1; i < seq.length; i++) if (seq[i] === seq[i - 1]) consecutive.push({ crop: seq[i], from: i });
  return {
    years: seq.length,
    distinctCrops: pos.size,
    repeats: [...pos.entries()].filter(([, y]) => y.length > 1).map(([crop, years]) => ({ crop, years })),
    consecutive,
    legumes: seq.filter((c) => LEGUMES.some((l) => c.includes(l))).length,
    covers: seq.filter((c) => c.includes("couvert") || c.includes("cipan") || c.includes("interculture")).length,
  };
}

/** Historique cultural d'une parcelle (une ligne par campagne, de la plus ancienne à la plus récente). */
export function plotHistory(ws: Workspace, plotId: string) {
  const camps = new Map(ws.data.campaigns.map((c) => [c.id, c]));
  return list(ws, "crops")
    .filter((c) => c.plotId === plotId)
    .map((c) => ({ crop: c, campaign: camps.get(String(c.campaignId)) }))
    .sort((a, b) => String(a.campaign?.start ?? "").localeCompare(String(b.campaign?.start ?? "")));
}

/** Campagne en cours à une date (la plus récente qui la contient). */
export function currentCampaign(ws: Workspace, today: string) {
  return list(ws, "campaigns")
    .filter((c) => String(c.start) <= today && today <= String(c.end))
    .sort((a, b) => String(b.start).localeCompare(String(a.start)))[0];
}

// ---------------------------------------------------------------- localisation
/** Centre approximatif (moyenne des sommets de l'anneau extérieur). */
export function ringCenter(rings: LngLat[][]): LngLat | undefined {
  const r = rings[0];
  if (!r?.length) return undefined;
  const pts = r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? r.slice(0, -1) : r;
  return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
}

/**
 * Point utilisé pour la météo de l'exploitation : coordonnées de la fiche, d'un site, puis
 * centre de la première parcelle dessinée. Arrondi à 0,01° (~1 km) avant tout appel externe.
 */
export function farmLocation(ws: Workspace): { lat: number; lon: number; from: string } | undefined {
  const r2 = (x: number) => Math.round(x * 100) / 100;
  if (typeof ws.farm?.lat === "number" && typeof ws.farm?.lon === "number") return { lat: r2(ws.farm.lat), lon: r2(ws.farm.lon), from: "fiche de l'exploitation" };
  const site = list(ws, "sites").find((s) => typeof s.lat === "number" && typeof s.lon === "number");
  if (site) return { lat: r2(site.lat as number), lon: r2(site.lon as number), from: `site « ${site.name} »` };
  const plot = list(ws, "plots").find((p) => Array.isArray(p.geometry));
  const c = plot && ringCenter(plot.geometry as LngLat[][]);
  if (c) return { lat: r2(c[1]), lon: r2(c[0]), from: `parcelle « ${plot!.name} »` };
  return undefined;
}
