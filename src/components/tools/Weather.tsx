"use client";

import { useEffect, useState } from "react";
import { Crosshair, Search } from "lucide-react";
import { useLocal } from "@/lib/local-store";

interface Place { name: string; lat: number; lon: number; admin?: string }
interface Daily {
  time: string[];
  temperature_2m_max: (number | null)[];
  temperature_2m_min: (number | null)[];
  precipitation_sum: (number | null)[];
  precipitation_probability_max: (number | null)[];
  wind_speed_10m_max: (number | null)[];
  wind_gusts_10m_max: (number | null)[];
  et0_fao_evapotranspiration: (number | null)[];
}

/** Coordonnées arrondies à 0,01° (~1 km) : aucune position précise n'est conservée ni transmise. */
const round = (x: number) => Math.round(x * 100) / 100;

const DAILY = "temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,et0_fao_evapotranspiration";

export function Weather() {
  const [place, setPlace, ready] = useLocal<Place | null>("agriterre:meteo-lieu", null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [data, setData] = useState<{ key: string; daily?: Daily; fetchedAt?: string; error?: string } | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  const key = place ? `${place.lat},${place.lon}` : "";

  useEffect(() => {
    if (!place) return;
    let cancelled = false;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&daily=${DAILY}&forecast_days=7&timezone=auto`;
    fetch(url)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok || j.error) throw new Error(j.reason ?? `HTTP ${r.status}`);
        return j;
      })
      .then((j) => !cancelled && setData({ key, daily: j.daily, fetchedAt: new Date().toLocaleString("fr-FR") }))
      .catch((e: Error) => !cancelled && setData({ key, error: e.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=fr`);
      const j = await r.json();
      setResults((j.results ?? []).map((x: { name: string; latitude: number; longitude: number; admin1?: string; country?: string }) => ({ name: x.name, lat: round(x.latitude), lon: round(x.longitude), admin: [x.admin1, x.country].filter(Boolean).join(", ") })));
    } catch {
      setResults([]);
    }
  }

  function locate() {
    setGeoError(null);
    if (!navigator.geolocation) return setGeoError("Géolocalisation non disponible sur cet appareil.");
    navigator.geolocation.getCurrentPosition(
      (p) => setPlace({ name: "Ma position (arrondie à ~1 km)", lat: round(p.coords.latitude), lon: round(p.coords.longitude) }),
      () => setGeoError("Position refusée ou indisponible. Recherchez une commune."),
      { maximumAge: 600_000, timeout: 10_000 },
    );
  }

  const loading = !!place && data?.key !== key;
  const d = data?.key === key ? data.daily : undefined;
  const sum = (a?: (number | null)[]) => (a ?? []).reduce<number>((s, v) => s + (v ?? 0), 0);
  const fmt = (v: number | null | undefined, digits = 0) => (v === null || v === undefined ? "—" : v.toLocaleString("fr-FR", { maximumFractionDigits: digits }));

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-beige bg-white p-4">
        <form onSubmit={search} className="flex flex-wrap gap-2" role="search">
          <label htmlFor="meteo-q" className="sr-only">Commune</label>
          <input id="meteo-q" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher une commune…" className="min-w-0 flex-1 rounded-md border border-beige px-3 py-2" />
          <button className="flex items-center gap-1 rounded-md bg-agri px-3 py-2 text-white"><Search className="h-4 w-4" /> Chercher</button>
          <button type="button" onClick={locate} className="flex items-center gap-1 rounded-md border border-beige px-3 py-2"><Crosshair className="h-4 w-4" /> Ma position</button>
        </form>
        {geoError && <p className="mt-2 text-sm text-terre">{geoError}</p>}
        {results.length > 0 && (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {results.map((r) => (
              <li key={`${r.lat},${r.lon},${r.name}`}>
                <button type="button" onClick={() => { setPlace(r); setResults([]); }} className="w-full rounded-lg border border-beige p-2 text-left text-sm hover:border-agri">
                  <strong>{r.name}</strong> <span className="text-ardoise/70">{r.admin}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {ready && !place && <p className="text-sm text-ardoise/80">Choisissez une commune pour afficher les prévisions à 7 jours.</p>}
      {place && (
        <section aria-labelledby="h-prev">
          <h2 id="h-prev" className="text-2xl">Prévisions — {place.name}</h2>
          <p className="text-xs text-ardoise/70">Point de calcul : {place.lat}° N, {place.lon}° E (arrondi). Modèles de prévision combinés par Open-Meteo.</p>
          {loading && <p className="mt-4" role="status">Chargement des prévisions…</p>}
          {data?.error && data.key === key && <p className="mt-4 text-terre" role="alert">Prévisions indisponibles ({data.error}). Aucune valeur n&apos;est affichée à la place ; consultez Météo-France.</p>}
          {d && (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-vert-clair p-4"><p className="text-sm">Pluie prévue (7 j)</p><p className="text-2xl font-semibold text-foret">{fmt(sum(d.precipitation_sum), 1)} mm</p></div>
                <div className="rounded-xl bg-vert-clair p-4"><p className="text-sm">ET0 cumulée (7 j)</p><p className="text-2xl font-semibold text-foret">{fmt(sum(d.et0_fao_evapotranspiration), 1)} mm</p></div>
                <div className="rounded-xl bg-vert-clair p-4"><p className="text-sm">Jours avec gel prévu</p><p className="text-2xl font-semibold text-foret">{d.temperature_2m_min.filter((t) => t !== null && t < 0).length}</p></div>
              </div>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-beige bg-white">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-beige text-left">
                    <th scope="col" className="p-2">Jour</th><th scope="col" className="p-2 text-right">T° min / max</th><th scope="col" className="p-2 text-right">Pluie</th><th scope="col" className="p-2 text-right">Prob. pluie</th><th scope="col" className="p-2 text-right">Vent max / rafales</th><th scope="col" className="p-2 text-right">ET0</th><th scope="col" className="p-2">Points d&apos;attention</th>
                  </tr></thead>
                  <tbody>
                    {d.time.map((t, i) => {
                      const wind = d.wind_speed_10m_max[i];
                      const flags = [
                        (d.temperature_2m_min[i] ?? 99) < 0 && "Gel",
                        (wind ?? 0) > 19 && "Vent > 19 km/h",
                        (d.precipitation_sum[i] ?? 0) >= 10 && "Fortes pluies",
                      ].filter(Boolean);
                      return (
                        <tr key={t} className="border-b border-beige/60 last:border-0">
                          <th scope="row" className="p-2 text-left font-normal capitalize">{new Date(t + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</th>
                          <td className="p-2 text-right tabular-nums">{fmt(d.temperature_2m_min[i])} / {fmt(d.temperature_2m_max[i])} °C</td>
                          <td className="p-2 text-right tabular-nums">{fmt(d.precipitation_sum[i], 1)} mm</td>
                          <td className="p-2 text-right tabular-nums">{fmt(d.precipitation_probability_max[i])} %</td>
                          <td className="p-2 text-right tabular-nums">{fmt(wind)} / {fmt(d.wind_gusts_10m_max[i])} km/h</td>
                          <td className="p-2 text-right tabular-nums">{fmt(d.et0_fao_evapotranspiration[i], 1)} mm</td>
                          <td className="p-2 text-xs">{flags.join(" · ")}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-ardoise/70">
                Source : <a className="underline" href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">Open-Meteo</a> (données sous licence CC BY 4.0), consultées le {data?.fetchedAt}. Prévisions : incertitude croissante avec l&apos;échéance. « Vent &gt; 19 km/h » : la réglementation française interdit les traitements phytosanitaires lorsque le vent dépasse 3 sur l&apos;échelle de Beaufort (arrêté du 4 mai 2017) — la décision se prend avec la mesure sur place. Pour les vigilances officielles, consultez Météo-France.
              </p>
            </>
          )}
        </section>
      )}
    </div>
  );
}
