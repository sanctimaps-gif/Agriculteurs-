/**
 * Alertes calculées à partir des prévisions Open-Meteo selon des seuils choisis
 * par l'utilisateur. Ce ne sont PAS des vigilances officielles (Météo-France).
 */
export interface AlertThresholds { frost: number; heat: number; rain: number; gust: number }
export const DEFAULT_THRESHOLDS: AlertThresholds = { frost: 0, heat: 32, rain: 20, gust: 70 };
export interface DailyForecast { time: string[]; temperature_2m_min: (number | null)[]; temperature_2m_max: (number | null)[]; precipitation_sum: (number | null)[]; wind_gusts_10m_max: (number | null)[] }
export type AlertKind = "gel" | "chaleur" | "pluie" | "vent";
export interface WeatherAlert { date: string; kind: AlertKind; value: number; threshold: number; message: string }

export const forecastAlertUrl = (lat: number, lon: number) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_min,temperature_2m_max,precipitation_sum,wind_gusts_10m_max&forecast_days=7&timezone=auto`;

export function computeAlerts(d: DailyForecast, t: AlertThresholds): WeatherAlert[] {
  const out: WeatherAlert[] = [];
  d.time.forEach((date, i) => {
    const tmin = d.temperature_2m_min[i], tmax = d.temperature_2m_max[i], rain = d.precipitation_sum[i], gust = d.wind_gusts_10m_max[i];
    if (tmin != null && tmin <= t.frost) out.push({ date, kind: "gel", value: tmin, threshold: t.frost, message: `Minimale prévue ${tmin} °C (seuil ${t.frost} °C)` });
    if (tmax != null && tmax >= t.heat) out.push({ date, kind: "chaleur", value: tmax, threshold: t.heat, message: `Maximale prévue ${tmax} °C (seuil ${t.heat} °C)` });
    if (rain != null && rain >= t.rain) out.push({ date, kind: "pluie", value: rain, threshold: t.rain, message: `Cumul prévu ${rain} mm (seuil ${t.rain} mm)` });
    if (gust != null && gust >= t.gust) out.push({ date, kind: "vent", value: gust, threshold: t.gust, message: `Rafales prévues ${gust} km/h (seuil ${t.gust} km/h)` });
  });
  return out;
}
