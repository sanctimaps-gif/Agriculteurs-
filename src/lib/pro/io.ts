import { collection, recordLabel, type BaseRecord, type CollectionId, type Field } from "./model";
import { createRecord, list, type Ctx, type Workspace } from "./store";
import { polygonAreaHa, round, type LngLat } from "./calc";

/**
 * Import et export dans des formats ouverts et documentés (docs/INTEGRATIONS.md).
 * - CSV (séparateur « ; », encodage UTF-8 avec BOM : s'ouvre directement dans un tableur) ;
 * - GeoJSON (parcelles, WGS84) ;
 * - JSON complet de l'espace de travail (format « agriterre-exploitation » v1).
 */

const esc = (v: unknown) => {
  const s = v === undefined || v === null ? "" : Array.isArray(v) ? v.join(", ") : String(v);
  return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function displayValue(ws: Workspace, f: Field, v: unknown): unknown {
  if (v === undefined) return "";
  if (f.type === "select") return f.options?.find(([k]) => k === v)?.[1] ?? v;
  if (f.type === "ref" && f.ref) return recordLabel(f.ref, ws.data[f.ref].find((r) => r.id === v));
  if (f.type === "bool") return v ? "oui" : "non";
  if (f.type === "number" && typeof v === "number") return String(v).replace(".", ",");
  if (f.type === "geometry" || f.type === "files") return Array.isArray(v) ? `${v.length} élément(s)` : "";
  return v;
}

/** Export CSV lisible (libellés, valeurs affichées) avec colonnes de provenance. */
export function toCsv(ws: Workspace, c: CollectionId, rows: BaseRecord[] = list(ws, c)): string {
  const fields = collection(c).fields.filter((f) => f.type !== "geometry" && f.type !== "files");
  const head = ["id", ...fields.map((f) => (f.unit ? `${f.label} (${f.unit})` : f.label)), "Origine", "Créé le", "Modifié le", "Auteur"];
  const lines = rows.map((r) => [r.id, ...fields.map((f) => displayValue(ws, f, r[f.key])), r.origin, r.createdAt, r.updatedAt, r.author].map(esc).join(";"));
  return "﻿" + [head.map(esc).join(";"), ...lines].join("\r\n");
}

/** Analyse CSV (séparateur « ; » ou « , » détecté, guillemets, retours à la ligne dans les champs). */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (q) {
      if (ch === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((x) => x.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((x) => x.trim() !== "")) rows.push(row);
  return rows;
}

const n = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");

/** Correspondance automatique des colonnes (clé technique ou libellé), modifiable par l'utilisateur. */
export function guessMapping(c: CollectionId, header: string[]): Record<number, string> {
  const map: Record<number, string> = {};
  const fields = collection(c).fields.filter((f) => !["geometry", "files", "ref"].includes(f.type));
  header.forEach((h, i) => {
    const f = fields.find((x) => n(x.key) === n(h) || n(x.label) === n(h));
    if (f) map[i] = f.key;
  });
  return map;
}

function convert(f: Field, raw: string): unknown {
  const v = raw.trim();
  if (v === "") return undefined;
  switch (f.type) {
    case "number": { const x = Number(v.replace(/\s/g, "").replace(",", ".")); return Number.isFinite(x) ? x : v; }
    case "bool": return ["oui", "true", "1", "x", "vrai"].includes(v.toLowerCase());
    case "select": return f.options?.find(([k, l]) => k === v || n(l) === n(v))?.[0] ?? v;
    case "date": {
      const m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : v.slice(0, 10);
    }
    case "tags": return v.split(",").map((t) => t.trim()).filter(Boolean);
    default: return v;
  }
}

export interface ImportReport { workspace: Workspace; imported: number; errors: { line: number; message: string }[] }

/** Importe des lignes CSV. Les lignes invalides sont signalées et ignorées, jamais « corrigées » en silence. */
export function importCsv(ws: Workspace, c: CollectionId, rows: string[][], mapping: Record<number, string>, ctx: Ctx = {}): ImportReport {
  const fields = new Map(collection(c).fields.map((f) => [f.key, f]));
  const errors: ImportReport["errors"] = [];
  let next = ws, imported = 0;
  rows.slice(1).forEach((row, idx) => {
    const draft: Record<string, unknown> = {};
    for (const [col, key] of Object.entries(mapping)) {
      const f = fields.get(key);
      if (!f) continue;
      const v = convert(f, row[Number(col)] ?? "");
      if (v !== undefined) draft[key] = v;
    }
    try {
      [next] = createRecord(next, c, draft, { origin: "import", ...ctx });
      imported++;
    } catch (e) {
      errors.push({ line: idx + 2, message: e instanceof Error ? e.message : String(e) });
    }
  });
  return { workspace: next, imported, errors };
}

// ---------------------------------------------------------------- GeoJSON
export function plotsToGeoJson(ws: Workspace) {
  return {
    type: "FeatureCollection" as const,
    features: list(ws, "plots").filter((p) => Array.isArray(p.geometry)).map((p) => ({
      type: "Feature" as const,
      id: p.id,
      geometry: { type: "Polygon" as const, coordinates: p.geometry as LngLat[][] },
      properties: { nom: p.name, surface_ha: p.areaHa ?? null, type: p.kind ?? null, avertissement: "Contour indicatif sans valeur juridique" },
    })),
  };
}

interface GeoFeature { type: string; geometry?: { type: string; coordinates: unknown } | null; properties?: Record<string, unknown> | null }

/**
 * Importe des polygones GeoJSON en parcelles (une parcelle par polygone ; un multipolygone
 * donne plusieurs parcelles numérotées). La surface est calculée depuis la géométrie.
 * Coordonnées attendues en WGS84 (longitude, latitude) : un fichier projeté (Lambert 93…) est refusé.
 */
export function importGeoJson(ws: Workspace, raw: unknown, nameProp = "nom", ctx: Ctx = {}): ImportReport {
  const fc = raw as { type?: string; features?: GeoFeature[] };
  const feats: GeoFeature[] = fc?.type === "FeatureCollection" ? fc.features ?? [] : fc?.type === "Feature" ? [fc as GeoFeature] : [];
  const errors: ImportReport["errors"] = [];
  let next = ws, imported = 0;
  feats.forEach((f, i) => {
    const g = f.geometry;
    const polys: LngLat[][][] = g?.type === "Polygon" ? [g.coordinates as LngLat[][]] : g?.type === "MultiPolygon" ? (g.coordinates as LngLat[][][]) : [];
    if (!polys.length) { errors.push({ line: i + 1, message: "géométrie non polygonale ignorée" }); return; }
    const props = f.properties ?? {};
    const base = String(props[nameProp] ?? props.name ?? props.nom ?? props.NOM ?? `Parcelle importée ${i + 1}`);
    polys.forEach((rings, k) => {
      const flat = rings.flat();
      if (flat.some(([x, y]) => Math.abs(x) > 180 || Math.abs(y) > 90)) { errors.push({ line: i + 1, message: "coordonnées hors WGS84 (fichier projeté ?) : reprojetez en EPSG:4326" }); return; }
      const clean = rings.map((r) => r.map(([x, y]) => [round(x, 7), round(y, 7)] as LngLat));
      try {
        [next] = createRecord(next, "plots", { name: polys.length > 1 ? `${base} (${k + 1})` : base, geometry: clean, areaHa: round(polygonAreaHa(clean), 4) }, { origin: "import", ...ctx });
        imported++;
      } catch (e) {
        errors.push({ line: i + 1, message: e instanceof Error ? e.message : String(e) });
      }
    });
  });
  return { workspace: next, imported, errors };
}
