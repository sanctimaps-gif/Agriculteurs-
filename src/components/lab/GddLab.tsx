"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GDD_MODEL, growingDegreeDays } from "@/lib/lab/models";
import type { DailySeries } from "@/lib/lab/weather-archive";
import { ModelCardView, Quiz, ReportButton, SimulationBadge, WeatherInput } from "./LabShared";

const PRESETS = [
  { label: "Blé tendre — base 0 °C (souvent retenue)", base: 0 },
  { label: "Maïs — base 6 °C (souvent retenue)", base: 6 },
  { label: "Personnalisée", base: NaN },
];

export function GddLab() {
  const year = new Date().getFullYear() - 1;
  const [data, setData] = useState<{ s: DailySeries; label: string } | null>(null);
  const [preset, setPreset] = useState(0);
  const [custom, setCustom] = useState(10);
  const [cap, setCap] = useState<number | "">("");
  const base = Number.isNaN(PRESETS[preset].base) ? custom : PRESETS[preset].base;
  const rows = useMemo(() => {
    if (!data) return [];
    const cum = growingDegreeDays(data.s.tmax, data.s.tmin, base, cap === "" ? undefined : cap);
    return data.s.dates.map((d, i) => ({ date: d, dj: Math.round(cum[i]), tmoy: Math.round(((data.s.tmax[i] + data.s.tmin[i]) / 2) * 10) / 10 }));
  }, [data, base, cap]);
  const total = rows.at(-1)?.dj ?? 0;

  return (
    <div>
      <SimulationBadge />
      <div className="mt-4"><WeatherInput onData={(s, label) => setData({ s, label })} defaultStart={`${year}-03-01`} defaultEnd={`${year}-07-31`} /></div>
      <div className="mt-4 flex flex-wrap items-end gap-3 text-sm">
        <label>Température de base<br />
          <select className="rounded-lg border border-ardoise/20 bg-white px-2 py-1.5" value={preset} onChange={(e) => setPreset(Number(e.target.value))}>
            {PRESETS.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}
          </select>
        </label>
        {Number.isNaN(PRESETS[preset].base) && <label>Base (°C)<br /><input type="number" className="w-20 rounded-lg border border-ardoise/20 px-2 py-1.5" value={custom} onChange={(e) => setCustom(Number(e.target.value))} /></label>}
        <label>Plafond (°C, facultatif)<br /><input type="number" className="w-24 rounded-lg border border-ardoise/20 px-2 py-1.5" value={cap} onChange={(e) => setCap(e.target.value === "" ? "" : Number(e.target.value))} /></label>
      </div>
      {data && rows.length > 0 && (
        <div className="mt-4 rounded-2xl border border-beige bg-white p-4">
          <p className="text-sm">{data.label} · {rows[0].date} → {rows.at(-1)!.date} · base {base} °C : <strong className="text-lg text-foret">{total} degrés-jours cumulés</strong></p>
          <div className="mt-3 h-72">
            <ResponsiveContainer>
              <LineChart data={rows} margin={{ left: 8, right: 8 }}>
                <CartesianGrid stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={40} />
                <YAxis tick={{ fontSize: 11 }} label={{ value: "°C·jour cumulés", angle: -90, position: "insideLeft", fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="dj" name="Degrés-jours cumulés" stroke="#257de0" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-2 text-sm"><summary className="cursor-pointer">Tableau des données</summary>
            <div className="max-h-60 overflow-auto"><table className="w-full text-xs"><thead><tr><th className="text-left">Date</th><th>T moy. (°C)</th><th>Cumul</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.date}><td>{r.date}</td><td className="text-center">{r.tmoy}</td><td className="text-center">{r.dj}</td></tr>)}</tbody></table></div>
          </details>
          <p className="mt-2 text-xs text-ardoise/70">Source des températures : {data.s.source.startsWith("http") ? <a className="underline" href={data.s.source} target="_blank" rel="noopener noreferrer">Open-Meteo (réanalyse)</a> : data.s.source}, consultée le {new Date(data.s.fetchedAt).toLocaleString("fr-FR")}.</p>
          <div className="mt-2"><ReportButton title="Degrés-jours de croissance" model={GDD_MODEL} inputs={{ Lieu: data.label, Période: `${rows[0].date} → ${rows.at(-1)!.date}`, "Base (°C)": base, "Plafond (°C)": cap === "" ? "aucun" : cap }} outputs={{ "Degrés-jours cumulés": total }} /></div>
        </div>
      )}
      <ModelCardView model={GDD_MODEL} />
      <Quiz id="degres-jours" questions={[
        { q: "Une journée à 4 °C de moyenne apporte combien de degrés-jours en base 6 °C ?", options: ["0", "4", "−2"], answer: 0, explanation: "On ne compte jamais de degrés-jours négatifs : max(0 ; 4 − 6) = 0." },
        { q: "Pourquoi la température de base diffère-t-elle entre le blé et le maïs ?", options: ["Par convention administrative", "Parce que leur croissance démarre à des températures différentes", "À cause du sol"], answer: 1, explanation: "Le maïs, plante d'origine tropicale, ne pousse guère sous 6 °C environ, alors que le blé se développe dès 0 °C." },
      ]} />
    </div>
  );
}
