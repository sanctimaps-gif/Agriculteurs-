"use client";

import { useMemo, useState } from "react";
import { SOIL_MODEL, reserveUtileMm, saxtonRawls, usdaTexture } from "@/lib/lab/models";
import { useLocal } from "@/lib/local-store";
import { ModelCardView, Quiz, ReportButton, SimulationBadge } from "./LabShared";

export const LAB_RU_KEY = "agriterre:lab-ru";

function Slider({ label, value, set, min, max, step = 1, unit }: { label: string; value: number; set: (n: number) => void; min: number; max: number; step?: number; unit: string }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span>{label}</span><strong>{value} {unit}</strong></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} className="w-full accent-[#47784D]" />
    </label>
  );
}

export function SoilLab() {
  const [sand, setSand] = useState(40);
  const [clay, setClay] = useState(20);
  const [om, setOm] = useState(2);
  const [depth, setDepth] = useState(80);
  const [stones, setStones] = useState(10);
  const [, setRu] = useLocal<number | null>(LAB_RU_KEY, null);
  const silt = 100 - sand - clay;
  const valid = silt >= 0;
  const r = useMemo(() => {
    if (!valid) return null;
    const w = saxtonRawls(sand, clay, om);
    return { cls: usdaTexture(sand, silt, clay), ...w, ru: reserveUtileMm(w.availableWater, depth, stones) };
  }, [sand, clay, om, depth, stones, silt, valid]);
  const outOfDomain = clay > 60 || om > 8;
  // Position dans le triangle : sommets argile (haut), sable (bas gauche), limon (bas droite)
  const px = (clay / 100) * 50 + (sand / 100) * 5 + (Math.max(0, silt) / 100) * 95;
  const py = (clay / 100) * 5 + (sand / 100) * 90 + (Math.max(0, silt) / 100) * 90;

  return (
    <div>
      <SimulationBadge />
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-beige bg-white p-4">
          <Slider label="Sable" value={sand} set={setSand} min={0} max={100} unit="%" />
          <Slider label="Argile" value={clay} set={setClay} min={0} max={100} unit="%" />
          <p className="text-sm">Limon (calculé) : <strong>{valid ? silt : "—"} %</strong></p>
          {!valid && <p className="text-sm text-red-800" role="alert">Sable + argile dépassent 100 % : diminuez l&apos;un des deux.</p>}
          <Slider label="Matière organique" value={om} set={setOm} min={0} max={10} step={0.5} unit="%" />
          <Slider label="Profondeur enracinée" value={depth} set={setDepth} min={10} max={200} step={10} unit="cm" />
          <Slider label="Éléments grossiers (cailloux)" value={stones} set={setStones} min={0} max={80} step={5} unit="%" />
        </div>
        <div className="rounded-2xl border border-beige bg-white p-4">
          <svg viewBox="0 0 100 100" className="mx-auto w-full max-w-xs" role="img" aria-label={`Position dans le triangle des textures : ${sand} % sable, ${silt} % limon, ${clay} % argile`}>
            <polygon points="50,5 5,90 95,90" fill="#E8EFE4" stroke="#294B35" strokeWidth="0.6" />
            <text x="50" y="3.5" fontSize="4" textAnchor="middle" fill="#353A35">Argile</text>
            <text x="3" y="96" fontSize="4" fill="#353A35">Sable</text>
            <text x="97" y="96" fontSize="4" textAnchor="end" fill="#353A35">Limon</text>
            {valid && <circle cx={px} cy={py} r="2.4" fill="#795B40" stroke="#FAF9F4" strokeWidth="0.8" />}
          </svg>
          {r && (
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <dt>Classe texturale (USDA)</dt><dd className="font-semibold">{r.cls}</dd>
              <dt>Capacité au champ</dt><dd className="font-semibold">{(r.fieldCapacity * 100).toFixed(1)} % vol.</dd>
              <dt>Point de flétrissement</dt><dd className="font-semibold">{(r.wiltingPoint * 100).toFixed(1)} % vol.</dd>
              <dt>Eau disponible</dt><dd className="font-semibold">{(r.availableWater * 100).toFixed(1)} % vol.</dd>
              <dt>Réserve utile simulée</dt><dd className="text-lg font-semibold text-foret">{Math.round(r.ru)} mm</dd>
            </dl>
          )}
          {outOfDomain && <p className="mt-2 text-sm text-red-800">Hors du domaine de validité du modèle (argile &gt; 60 % ou MO &gt; 8 %) : résultat peu fiable.</p>}
          {r && (
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setRu(Math.round(r.ru))} className="rounded-full bg-agri px-3 py-1.5 text-sm font-semibold text-white">Utiliser cette RU dans le bilan hydrique</button>
              <ReportButton title="Texture et réserve utile" model={SOIL_MODEL}
                inputs={{ "Sable (%)": sand, "Limon (%)": silt, "Argile (%)": clay, "Matière organique (%)": om, "Profondeur (cm)": depth, "Cailloux (%)": stones }}
                outputs={{ "Classe USDA": r.cls, "Capacité au champ (% vol.)": (r.fieldCapacity * 100).toFixed(1), "Point de flétrissement (% vol.)": (r.wiltingPoint * 100).toFixed(1), "Réserve utile (mm)": Math.round(r.ru) }} />
            </div>
          )}
        </div>
      </div>
      <ModelCardView model={SOIL_MODEL} />
      <Quiz id="texture-reserve-utile" questions={[
        { q: "Quelle fraction a les particules les plus fines ?", options: ["Le sable", "Le limon", "L'argile"], answer: 2, explanation: "Les argiles mesurent moins de 2 micromètres." },
        { q: "Augmenter la part de sable, à matière organique égale, a tendance à…", options: ["augmenter la réserve utile", "diminuer la réserve utile", "ne rien changer"], answer: 1, explanation: "Les sables retiennent peu d'eau : l'eau s'écoule vite entre les gros grains." },
        { q: "Les cailloux réduisent la réserve utile parce que…", options: ["ils absorbent l'eau", "ils occupent du volume sans retenir d'eau utile", "ils réchauffent le sol"], answer: 1, explanation: "Le volume occupé par les éléments grossiers est retranché du calcul." },
      ]} />
    </div>
  );
}
