"use client";

import { useMemo, useState } from "react";
import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { WATER_MODEL, waterBalance } from "@/lib/lab/models";
import type { DailySeries } from "@/lib/lab/weather-archive";
import { useLocal } from "@/lib/local-store";
import { ModelCardView, Quiz, ReportButton, SimulationBadge, WeatherInput } from "./LabShared";
import { LAB_RU_KEY } from "./SoilLab";

export function WaterLab() {
  const year = new Date().getFullYear() - 1;
  const [savedRu] = useLocal<number | null>(LAB_RU_KEY, null);
  const [data, setData] = useState<{ s: DailySeries; label: string } | null>(null);
  const [ru, setRu] = useState<number | null>(null);
  const [kc, setKc] = useState(1);
  const [p, setP] = useState(0.5);
  const RU = ru ?? savedRu ?? 120;
  const rows = useMemo(() => {
    if (!data) return [];
    const steps = waterBalance(data.s.dates.map((_, i) => ({ p: data.s.precipitation[i], et0: data.s.et0[i] })), RU, kc, p);
    return data.s.dates.map((d, i) => ({ date: d, reserve: Math.round(steps[i].reserve), pluie: data.s.precipitation[i], stress: steps[i].stress, drainage: steps[i].drainage }));
  }, [data, RU, kc, p]);
  const stressDays = rows.filter((r) => r.stress).length;
  const drainage = Math.round(rows.reduce((a, r) => a + r.drainage, 0));
  const num = "w-24 rounded-lg border border-ardoise/20 px-2 py-1.5";

  return (
    <div>
      <SimulationBadge />
      <div className="mt-4"><WeatherInput onData={(s, label) => setData({ s, label })} defaultStart={`${year}-04-01`} defaultEnd={`${year}-08-31`} /></div>
      <div className="mt-4 flex flex-wrap items-end gap-3 text-sm">
        <label>Réserve utile (mm)<br /><input type="number" min={10} max={300} className={num} value={RU} onChange={(e) => setRu(Number(e.target.value))} /></label>
        <label>Kc<br /><input type="number" min={0.1} max={1.4} step={0.05} className={num} value={kc} onChange={(e) => setKc(Number(e.target.value))} /></label>
        <label>Fraction facilement utilisable p<br /><input type="number" min={0.1} max={0.9} step={0.05} className={num} value={p} onChange={(e) => setP(Number(e.target.value))} /></label>
        {savedRu !== null && ru === null && <span className="text-xs text-ardoise/70">RU reprise du laboratoire des sols.</span>}
      </div>
      {data && rows.length > 0 && (
        <div className="mt-4 rounded-2xl border border-beige bg-white p-4">
          <p className="text-sm">{data.label} : <strong>{stressDays} jours de stress hydrique simulé</strong> · drainage cumulé simulé : <strong>{drainage} mm</strong></p>
          <div className="mt-3 h-72">
            <ResponsiveContainer>
              <ComposedChart data={rows} margin={{ left: 8, right: 8 }}>
                <CartesianGrid stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} minTickGap={40} />
                <YAxis tick={{ fontSize: 11 }} label={{ value: "mm", angle: -90, position: "insideLeft", fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="pluie" name="Pluie journalière" fill="#f47230" />
                <Line type="monotone" dataKey="reserve" name="Réserve en eau simulée" stroke="#257de0" strokeWidth={2} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-xs text-ardoise/70">Pluie et ET0 : {data.s.source.startsWith("http") ? "Open-Meteo (réanalyse ERA5)" : data.s.source}. Les deux grandeurs sont en millimètres (même axe).</p>
          <div className="mt-2"><ReportButton title="Bilan hydrique" model={WATER_MODEL} inputs={{ Lieu: data.label, "RU (mm)": RU, Kc: kc, p }} outputs={{ "Jours de stress simulé": stressDays, "Drainage cumulé (mm)": drainage }} /></div>
        </div>
      )}
      <ModelCardView model={WATER_MODEL} />
      <Quiz id="bilan-hydrique" questions={[
        { q: "Que se passe-t-il quand la pluie dépasse ce que le sol peut stocker ?", options: ["L'eau draine en profondeur (ou ruisselle)", "La réserve dépasse la RU", "La plante transpire plus"], answer: 0, explanation: "Au-delà de la réserve utile, l'eau n'est plus retenue : elle draine vers les nappes." },
        { q: "Un Kc plus élevé signifie…", options: ["une culture qui consomme moins", "une culture qui consomme plus que la référence", "un sol plus profond"], answer: 1, explanation: "ETc = Kc × ET0 : une culture couvrante en pleine croissance a un Kc proche ou supérieur à 1." },
      ]} />
    </div>
  );
}
