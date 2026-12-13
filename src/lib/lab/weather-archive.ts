/** Données journalières passées (Open-Meteo, API historique) — réanalyses, pas des mesures de station. */
export interface DailySeries { dates: string[]; tmax: number[]; tmin: number[]; precipitation: number[]; et0: number[]; source: string; fetchedAt: string }

export function archiveUrl(lat: number, lon: number, start: string, end: string) {
  const u = new URL("https://archive-api.open-meteo.com/v1/archive");
  u.searchParams.set("latitude", lat.toFixed(2));
  u.searchParams.set("longitude", lon.toFixed(2));
  u.searchParams.set("start_date", start);
  u.searchParams.set("end_date", end);
  u.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration");
  u.searchParams.set("timezone", "Europe/Paris");
  return u.toString();
}

export function parseArchive(json: unknown, url: string): DailySeries {
  const j = json as { error?: boolean; reason?: string; daily?: Record<string, (number | null)[] | string[]> };
  if (j.error) throw new Error(j.reason ?? "Erreur du service météo");
  const d = j.daily;
  if (!d || !Array.isArray(d.time)) throw new Error("Réponse du service météo inattendue");
  const dates = d.time as string[];
  const keep: number[] = [];
  dates.forEach((_, i) => {
    if ([d.temperature_2m_max, d.temperature_2m_min, d.precipitation_sum, d.et0_fao_evapotranspiration].every((a) => a && (a as (number | null)[])[i] !== null)) keep.push(i);
  });
  const pick = (k: string) => keep.map((i) => (d[k] as number[])[i]);
  return { dates: keep.map((i) => dates[i]), tmax: pick("temperature_2m_max"), tmin: pick("temperature_2m_min"), precipitation: pick("precipitation_sum"), et0: pick("et0_fao_evapotranspiration"), source: url, fetchedAt: new Date().toISOString() };
}

/** Saisie manuelle : lignes « date;tmax;tmin;pluie;et0 » (séparateur ; ou , ou tabulation). */
export function parseManual(text: string): DailySeries {
  const rows = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^date/i.test(l));
  const out: DailySeries = { dates: [], tmax: [], tmin: [], precipitation: [], et0: [], source: "Données saisies par l'utilisateur", fetchedAt: new Date().toISOString() };
  rows.forEach((l, n) => {
    // Séparateur « ; » ou tabulation (virgule décimale autorisée), sinon virgule (point décimal).
    const c = (/[;\t]/.test(l) ? l.split(/[;\t]/) : l.split(",")).map((x) => x.trim().replace(",", "."));
    const nums = c.slice(1, 5).map(Number);
    if (c.length < 5 || nums.some((x) => !Number.isFinite(x))) throw new Error(`Ligne ${n + 1} invalide : « ${l} » (attendu : date;tmax;tmin;pluie;et0).`);
    out.dates.push(c[0]); out.tmax.push(nums[0]); out.tmin.push(nums[1]); out.precipitation.push(nums[2]); out.et0.push(nums[3]);
  });
  if (!out.dates.length) throw new Error("Aucune donnée saisie.");
  return out;
}
