"use client";

import { useEffect, useState } from "react";
import { computeAlerts, DEFAULT_THRESHOLDS, type WeatherAlert } from "@/lib/alerts/weather-alerts";
import { useLocal } from "@/lib/local-store";

interface Daily {
  time: string[];
  temperature_2m_max: (number | null)[];
  temperature_2m_min: (number | null)[];
  precipitation_sum: (number | null)[];
  wind_gusts_10m_max: (number | null)[];
  relative_humidity_2m_mean?: (number | null)[];
  shortwave_radiation_sum?: (number | null)[];
  et0_fao_evapotranspiration?: (number | null)[];
}

export function forecastUrl(lat: number, lon: number) {
  const daily = "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max,relative_humidity_2m_mean,shortwave_radiation_sum,et0_fao_evapotranspiration";
  return `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=${daily}&past_days=7&forecast_days=7&timezone=auto`;
}

/**
 * Météo de l'exploitation (Open-Meteo). Les 7 jours passés sont des valeurs de modèles
 * (non des observations de station) ; les 7 jours suivants sont des prévisions.
 */
export function FarmWeather({ lat, lon, from, compact = false }: { lat: number; lon: number; from: string; compact?: boolean }) {
  const key = `${lat},${lon}`;
  const [state, setState] = useState<{ key: string; daily?: Daily; at?: string; error?: string } | null>(null);
  const [t] = useLocal("agriterre:alertes-seuils", DEFAULT_THRESHOLDS);
  useEffect(() => {
    let off = false;
    fetch(forecastUrl(lat, lon))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((j) => !off && setState({ key, daily: j.daily, at: new Date().toISOString() }))
      .catch((e: Error) => !off && setState({ key, error: e.message }));
    return () => { off = true; };
  }, [key, lat, lon]);
  const d = state?.key === key ? state.daily : undefined;
  const todayIso = new Date().toISOString().slice(0, 10);
  const future = d ? d.time.map((_, i) => i).filter((i) => d.time[i] >= todayIso) : [];
  const alerts: WeatherAlert[] = d ? computeAlerts({ ...d, time: future.map((i) => d.time[i]), temperature_2m_min: future.map((i) => d.temperature_2m_min[i]), temperature_2m_max: future.map((i) => d.temperature_2m_max[i]), precipitation_sum: future.map((i) => d.precipitation_sum[i]), wind_gusts_10m_max: future.map((i) => d.wind_gusts_10m_max[i]) }, { ...DEFAULT_THRESHOLDS, ...t }) : [];
  const fmt = (v: number | null | undefined, u: string) => (v === null || v === undefined ? "—" : `${Math.round(v * 10) / 10} ${u}`);
  const rows = compact ? future.slice(0, 4) : d?.time.map((_, i) => i) ?? [];
  return (
    <div>
      {state?.key === key && state.error && <p className="text-sm text-terre">Prévisions indisponibles ({state.error}). Aucune valeur n’est affichée à la place.</p>}
      {!state && <p className="text-sm">Chargement des prévisions…</p>}
      {d && (
        <>
          {alerts.length > 0 && (
            <ul className="mb-3 space-y-1 text-sm">
              {alerts.map((a, i) => <li key={i} className="rounded-lg bg-terre/10 px-2 py-1"><strong>{new Date(a.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" })}</strong> — {a.message} <span className="text-xs">(prévision)</span></li>)}
            </ul>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <caption className="sr-only">Météo jour par jour</caption>
              <thead><tr className="text-left text-xs text-ardoise/70"><th className="py-1 pr-2">Jour</th><th className="pr-2">Nature</th><th className="pr-2">Min</th><th className="pr-2">Max</th><th className="pr-2">Pluie</th><th className="pr-2">Rafales</th>{!compact && <><th className="pr-2">Humidité</th><th className="pr-2">Rayonnement</th><th>ET0</th></>}</tr></thead>
              <tbody>
                {rows.map((i) => {
                  const past = d.time[i] < todayIso;
                  return (
                    <tr key={d.time[i]} className={`border-t border-beige ${past ? "text-ardoise/70" : ""}`}>
                      <td className="py-1 pr-2">{new Date(d.time[i]).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</td>
                      <td className="pr-2 text-xs">{past ? "modèle (passé)" : "prévision"}</td>
                      <td className="pr-2">{fmt(d.temperature_2m_min[i], "°C")}</td>
                      <td className="pr-2">{fmt(d.temperature_2m_max[i], "°C")}</td>
                      <td className="pr-2">{fmt(d.precipitation_sum[i], "mm")}</td>
                      <td className="pr-2">{fmt(d.wind_gusts_10m_max[i], "km/h")}</td>
                      {!compact && <><td className="pr-2">{fmt(d.relative_humidity_2m_mean?.[i], "%")}</td><td className="pr-2">{fmt(d.shortwave_radiation_sum?.[i], "MJ/m²")}</td><td>{fmt(d.et0_fao_evapotranspiration?.[i], "mm")}</td></>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="mt-2 text-xs text-ardoise/70">
        Fournisseur : Open-Meteo (modèles météorologiques). Zone : point {lat.toFixed(2)}, {lon.toFixed(2)} (~1 km, d’après {from}). {state?.at ? `Consulté le ${new Date(state.at).toLocaleString("fr-FR")}. ` : ""}
        Valeurs passées issues de modèles, pas d’observations de station ; prévisions valables 7 jours, précision décroissante avec l’échéance. Ce ne sont pas des vigilances officielles (<a className="underline" href="https://vigilance.meteofrance.fr" target="_blank" rel="noopener noreferrer">vigilance Météo-France</a>).
      </p>
    </div>
  );
}
