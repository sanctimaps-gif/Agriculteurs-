import { WB_INDICATORS, getIndicator, type IndicatorDef, type Observation } from "@/lib/data/worldbank";

export const indicatorSlug = (code: string) => code.toLowerCase().replace(/\./g, "-");
export const indicatorFromSlug = (slug: string): IndicatorDef | undefined => WB_INDICATORS.find((i) => indicatorSlug(i.code) === slug);

export interface IndicatorMeta { name: string; sourceNote: string; sourceOrganization: string; source: string; topics: string[] }

/** Métadonnées officielles d'un indicateur (API v2 « indicator »). */
export function parseIndicatorMeta(json: unknown): IndicatorMeta | null {
  if (!Array.isArray(json) || !Array.isArray(json[1]) || !json[1][0]) return null;
  const m = json[1][0] as { name?: string; sourceNote?: string; sourceOrganization?: string; source?: { value?: string }; topics?: { value?: string }[] };
  return { name: m.name ?? "", sourceNote: m.sourceNote ?? "", sourceOrganization: m.sourceOrganization ?? "", source: m.source?.value ?? "", topics: (m.topics ?? []).map((t) => t.value ?? "").filter(Boolean) };
}

export async function fetchIndicatorMeta(code: string): Promise<IndicatorMeta | null> {
  if (!getIndicator(code)) return null;
  try {
    const r = await fetch(`https://api.worldbank.org/v2/indicator/${code}?format=json`, { next: { revalidate: 86400 * 7 } });
    return r.ok ? parseIndicatorMeta(await r.json()) : null;
  } catch {
    return null;
  }
}

const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

/** Export CSV avec métadonnées et source en en-tête (licence CC BY 4.0). */
export function toCsv(ind: IndicatorDef, obs: Observation[], meta: { lastUpdated: string | null; fetchedAt: string }) {
  const head = [
    `# Indicateur : ${ind.label} (${ind.code})`,
    `# Unité : ${ind.unit}`,
    `# Source : Banque mondiale, World Development Indicators — https://data.worldbank.org/indicator/${ind.code}`,
    `# Licence : CC BY 4.0`,
    `# Dernière mise à jour de la source : ${meta.lastUpdated ?? "non indiquée"}`,
    `# Extraction : ${meta.fetchedAt}`,
    ind.note ? `# Note : ${ind.note}` : null,
  ].filter(Boolean);
  const rows = obs.filter((o) => o.value !== null).map((o) => [o.country, o.iso3, o.year, o.value as number].map(cell).join(";"));
  return [...head, ["pays", "iso3", "annee", "valeur"].join(";"), ...rows].join("\n");
}
