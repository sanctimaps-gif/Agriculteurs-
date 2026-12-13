"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocal } from "@/lib/local-store";
import { computeAlerts, DEFAULT_THRESHOLDS, forecastAlertUrl, type AlertThresholds, type WeatherAlert } from "@/lib/alerts/weather-alerts";

interface Place { name: string; lat: number; lon: number }
const ICON = { gel: "❄️", chaleur: "🌡️", pluie: "🌧️", vent: "💨" } as const;

/** Alertes personnalisées : seuils locaux, lieu partagé avec la rubrique Météo. */
export function AlertsPanel() {
  const [place] = useLocal<Place | null>("agriterre:meteo-lieu", null);
  const [t, setT] = useLocal<AlertThresholds>("agriterre:alertes-seuils", DEFAULT_THRESHOLDS);
  const [state, setState] = useState<{ key: string; alerts?: WeatherAlert[]; error?: string; at?: string } | null>(null);
  const key = place ? `${place.lat},${place.lon}` : "";

  useEffect(() => {
    if (!place) return;
    let off = false;
    fetch(forecastAlertUrl(place.lat, place.lon))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((j) => !off && setState({ key, alerts: computeAlerts(j.daily, { ...DEFAULT_THRESHOLDS, ...t }), at: new Date().toISOString() }))
      .catch((e: Error) => !off && setState({ key, error: e.message }));
    return () => { off = true; };
  }, [key, place, t]);

  const num = "w-20 rounded-lg border border-ardoise/20 px-2 py-1";
  return (
    <div className="rounded-2xl border border-beige bg-white p-4">
      <h3 className="text-lg font-semibold">Alertes météo à 7 jours</h3>
      {!place ? (
        <p className="mt-2 text-sm">Choisissez d&apos;abord un lieu dans la rubrique <Link className="underline" href="/meteo">Météo agricole</Link> : il sera réutilisé ici (enregistré sur cet appareil uniquement).</p>
      ) : (
        <>
          <p className="text-sm text-ardoise/80">Lieu : {place.name}</p>
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            {([["frost", "Gel ≤", "°C"], ["heat", "Chaleur ≥", "°C"], ["rain", "Pluie ≥", "mm"], ["gust", "Rafales ≥", "km/h"]] as const).map(([k, l, u]) => (
              <label key={k}>{l} <input type="number" className={num} value={t[k]} onChange={(e) => setT({ ...t, [k]: Number(e.target.value) })} /> {u}</label>
            ))}
          </div>
          {state?.key === key && state.error && <p className="mt-2 text-sm text-terre">Prévisions indisponibles ({state.error}) : aucune alerte calculée.</p>}
          {state?.key === key && state.alerts && (state.alerts.length === 0
            ? <p className="mt-2 text-sm">Aucun seuil dépassé dans les prévisions des 7 prochains jours.</p>
            : <ul className="mt-2 space-y-1 text-sm">{state.alerts.map((a, i) => <li key={i}><span aria-hidden="true">{ICON[a.kind]}</span> <strong>{new Date(a.date).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</strong> — {a.message}</li>)}</ul>)}
          <p className="mt-2 text-xs text-ardoise/70">Calculé à partir des prévisions Open-Meteo{state?.at ? ` consultées le ${new Date(state.at).toLocaleString("fr-FR")}` : ""}. Ce ne sont pas des vigilances officielles : consultez la <a className="underline" href="https://vigilance.meteofrance.fr" target="_blank" rel="noopener noreferrer">vigilance Météo-France</a>.</p>
        </>
      )}
    </div>
  );
}
