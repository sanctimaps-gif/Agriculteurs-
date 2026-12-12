/**
 * Connecteur Banque mondiale — World Development Indicators (API v2).
 * Licence des données : CC BY 4.0. Documentation : https://datahelpdesk.worldbank.org/
 *
 * Tous les codes d'indicateurs ci-dessous ont été appelés avec succès sur
 * api.worldbank.org le 2026-12-12 pendant le développement.
 */

export interface IndicatorDef {
  code: string;
  label: string;
  unit: string;
  theme: "surfaces" | "production" | "emploi_economie" | "commerce" | "eau_environnement" | "alimentation";
  /** Nombre de décimales à l'affichage */
  decimals: number;
  note?: string;
}

export const WB_INDICATORS: IndicatorDef[] = [
  { code: "AG.LND.AGRI.ZS", label: "Surface agricole (% de la superficie terrestre)", unit: "%", theme: "surfaces", decimals: 1 },
  { code: "AG.LND.AGRI.K2", label: "Surface agricole", unit: "km²", theme: "surfaces", decimals: 0 },
  { code: "AG.LND.ARBL.ZS", label: "Terres arables (% de la superficie terrestre)", unit: "%", theme: "surfaces", decimals: 1 },
  { code: "AG.LND.ARBL.HA", label: "Terres arables", unit: "ha", theme: "surfaces", decimals: 0 },
  { code: "AG.LND.CREL.HA", label: "Surface en céréales", unit: "ha", theme: "surfaces", decimals: 0 },
  { code: "AG.LND.FRST.ZS", label: "Surface forestière (% de la superficie terrestre)", unit: "%", theme: "surfaces", decimals: 1 },
  { code: "AG.YLD.CREL.KG", label: "Rendement céréalier", unit: "kg/ha", theme: "production", decimals: 0, note: "Moyenne toutes céréales confondues, récoltées en grain (définition FAO)." },
  { code: "AG.PRD.CREL.MT", label: "Production de céréales", unit: "t", theme: "production", decimals: 0 },
  { code: "AG.PRD.FOOD.XD", label: "Indice de production alimentaire (2014-2016 = 100)", unit: "indice", theme: "production", decimals: 1 },
  { code: "AG.PRD.CROP.XD", label: "Indice de production végétale (2014-2016 = 100)", unit: "indice", theme: "production", decimals: 1 },
  { code: "AG.PRD.LVSK.XD", label: "Indice de production animale (2014-2016 = 100)", unit: "indice", theme: "production", decimals: 1 },
  { code: "AG.CON.FERT.ZS", label: "Consommation d'engrais (kg par ha de terres arables)", unit: "kg/ha", theme: "production", decimals: 1 },
  { code: "SL.AGR.EMPL.ZS", label: "Emploi agricole (% de l'emploi total)", unit: "%", theme: "emploi_economie", decimals: 1, note: "Estimation modélisée de l'OIT." },
  { code: "NV.AGR.TOTL.ZS", label: "Valeur ajoutée agriculture, sylviculture et pêche (% du PIB)", unit: "%", theme: "emploi_economie", decimals: 1 },
  { code: "NV.AGR.TOTL.CD", label: "Valeur ajoutée agriculture, sylviculture et pêche", unit: "US$ courants", theme: "emploi_economie", decimals: 0 },
  { code: "SP.RUR.TOTL.ZS", label: "Population rurale (% de la population)", unit: "%", theme: "emploi_economie", decimals: 1 },
  { code: "TX.VAL.FOOD.ZS.UN", label: "Exportations alimentaires (% des exportations de marchandises)", unit: "%", theme: "commerce", decimals: 1 },
  { code: "TM.VAL.FOOD.ZS.UN", label: "Importations alimentaires (% des importations de marchandises)", unit: "%", theme: "commerce", decimals: 1 },
  { code: "AG.LND.IRIG.AG.ZS", label: "Terres agricoles irriguées (% de la surface agricole)", unit: "%", theme: "eau_environnement", decimals: 1 },
  { code: "ER.H2O.FWAG.ZS", label: "Prélèvements d'eau douce pour l'agriculture (% des prélèvements totaux)", unit: "%", theme: "eau_environnement", decimals: 1 },
  { code: "EN.GHG.CH4.AG.MT.CE.AR5", label: "Émissions de méthane de l'agriculture", unit: "Mt CO₂e", theme: "eau_environnement", decimals: 1 },
  { code: "EN.GHG.N2O.AG.MT.CE.AR5", label: "Émissions de protoxyde d'azote de l'agriculture", unit: "Mt CO₂e", theme: "eau_environnement", decimals: 1 },
  { code: "EN.GHG.CO2.AG.MT.CE.AR5", label: "Émissions de CO₂ de l'agriculture", unit: "Mt CO₂e", theme: "eau_environnement", decimals: 2 },
  { code: "SN.ITK.DEFC.ZS", label: "Prévalence de la sous-alimentation (% de la population)", unit: "%", theme: "alimentation", decimals: 1, note: "Estimation FAO ; valeurs basses souvent plafonnées (« < 2,5 »)." },
];

export const THEME_LABELS: Record<IndicatorDef["theme"], string> = {
  surfaces: "Surfaces",
  production: "Production et rendements",
  emploi_economie: "Emploi et économie",
  commerce: "Commerce",
  eau_environnement: "Eau et environnement",
  alimentation: "Alimentation",
};

export function getIndicator(code: string): IndicatorDef | undefined {
  return WB_INDICATORS.find((i) => i.code === code);
}

export interface Observation {
  country: string; // nom
  iso3: string;
  year: number;
  value: number | null;
}

export interface SeriesResult {
  indicator: IndicatorDef;
  observations: Observation[];
  lastUpdated: string | null;
  sourceUrl: string;
  fetchedAt: string;
}

const API = "https://api.worldbank.org/v2";

const ISO3 = /^[A-Z]{3}$/;

export function buildSeriesUrl(code: string, iso3: string[], from: number, to: number): string {
  if (!getIndicator(code)) throw new Error(`Indicateur non autorisé : ${code}`);
  if (iso3.length === 0 || iso3.length > 12 || !iso3.every((c) => ISO3.test(c))) throw new Error("Codes pays invalides (ISO3, 1 à 12).");
  if (!(from >= 1960 && to <= 2100 && from <= to)) throw new Error("Période invalide.");
  return `${API}/country/${iso3.join(";")}/indicator/${code}?format=json&per_page=2000&date=${from}:${to}`;
}

export function parseWorldBank(json: unknown): { observations: Observation[]; lastUpdated: string | null } {
  if (!Array.isArray(json) || json.length < 2) {
    const msg = Array.isArray(json) && json[0]?.message ? JSON.stringify(json[0].message) : "réponse inattendue";
    throw new Error(`Banque mondiale : ${msg}`);
  }
  const meta = json[0] as { lastupdated?: string };
  const rows = (json[1] ?? []) as { country: { value: string }; countryiso3code: string; date: string; value: number | null }[];
  const observations = rows
    .map((r) => ({ country: r.country.value, iso3: r.countryiso3code, year: Number(r.date), value: r.value }))
    .sort((a, b) => a.year - b.year);
  return { observations, lastUpdated: meta.lastupdated ?? null };
}

export async function fetchSeries(code: string, iso3: string[], from = 1990, to = new Date().getFullYear()): Promise<SeriesResult> {
  const url = buildSeriesUrl(code, iso3, from, to);
  const res = await fetch(url, { next: { revalidate: 86400 }, headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`Banque mondiale : HTTP ${res.status}`);
  const { observations, lastUpdated } = parseWorldBank(await res.json());
  return {
    indicator: getIndicator(code)!,
    observations,
    lastUpdated,
    sourceUrl: `https://data.worldbank.org/indicator/${code}`,
    fetchedAt: new Date().toISOString(),
  };
}

/** Dernière valeur non nulle par pays. */
export function latestByCountry(obs: Observation[]): Observation[] {
  const m = new Map<string, Observation>();
  for (const o of obs) {
    if (o.value === null) continue;
    const prev = m.get(o.iso3);
    if (!prev || o.year > prev.year) m.set(o.iso3, o);
  }
  return [...m.values()];
}
