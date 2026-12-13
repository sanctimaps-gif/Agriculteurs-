"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ECO_MODEL, lotkaVolterra } from "@/lib/lab/models";
import { ModelCardView, Quiz, ReportButton, SimulationBadge } from "./LabShared";

export function EcoLab() {
  const [a, setA] = useState(0.1);
  const [b, setB] = useState(0.02);
  const [c, setC] = useState(0.01);
  const [d, setD] = useState(0.1);
  const [prey0, setPrey0] = useState(40);
  const [pred0, setPred0] = useState(9);
  const rows = useMemo(() => lotkaVolterra({ prey0, pred0, a, b, c, d, days: 200 }).map((r) => ({ jour: Math.round(r.t), proies: Math.round(r.prey * 10) / 10, predateurs: Math.round(r.pred * 10) / 10 })), [a, b, c, d, prey0, pred0]);
  const field = (label: string, v: number, set: (n: number) => void, step: number) => (
    <label className="text-sm">{label}<br /><input type="number" step={step} min={0} value={v} onChange={(e) => set(Number(e.target.value))} className="w-24 rounded-lg border border-ardoise/20 px-2 py-1.5" /></label>
  );
  return (
    <div>
      <SimulationBadge />
      <div className="mt-4 flex flex-wrap gap-3">
        {field("Proies au départ", prey0, setPrey0, 1)}
        {field("Prédateurs au départ", pred0, setPred0, 1)}
        {field("a — croissance des proies", a, setA, 0.01)}
        {field("b — prédation", b, setB, 0.005)}
        {field("c — conversion", c, setC, 0.005)}
        {field("d — mortalité prédateurs", d, setD, 0.01)}
      </div>
      <div className="mt-4 h-72 rounded-2xl border border-beige bg-white p-2">
        <ResponsiveContainer>
          <LineChart data={rows} margin={{ left: 8, right: 8 }}>
            <CartesianGrid stroke="#e5e7eb" vertical={false} />
            <XAxis dataKey="jour" tick={{ fontSize: 11 }} label={{ value: "jours", position: "insideBottomRight", fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} label={{ value: "effectifs (unités arbitraires)", angle: -90, position: "insideLeft", fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="proies" name="Proies (ex. pucerons)" stroke="#257de0" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="predateurs" name="Prédateurs (ex. coccinelles)" stroke="#f47230" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2"><ReportButton title="Proies et prédateurs" model={ECO_MODEL} inputs={{ "Proies initiales": prey0, "Prédateurs initiaux": pred0, a, b, c, d }} outputs={{ "Proies max": Math.max(...rows.map((r) => r.proies)), "Prédateurs max": Math.max(...rows.map((r) => r.predateurs)) }} /></div>
      <ModelCardView model={ECO_MODEL} />
      <Quiz id="proies-predateurs" questions={[
        { q: "Dans le modèle, que se passe-t-il juste après un pic de proies ?", options: ["Les prédateurs augmentent", "Les prédateurs disparaissent", "Rien"], answer: 0, explanation: "Plus de nourriture permet aux prédateurs de se multiplier, avec un décalage." },
        { q: "Pourquoi parle-t-on de « régulation naturelle » ?", options: ["Les prédateurs limitent la croissance des proies", "Les proies régulent la météo", "Le modèle est parfait"], answer: 0, explanation: "Les auxiliaires (coccinelles, syrphes…) limitent les ravageurs, sans les éliminer complètement." },
      ]} />
    </div>
  );
}
