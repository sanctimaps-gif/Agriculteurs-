"use client";

import { useState } from "react";
import * as c from "@/lib/calc";

function Num({ label, value, onChange, unit, step = "any", min }: { label: string; value: number; onChange: (v: number) => void; unit?: string; step?: string; min?: number }) {
  return (
    <label className="flex flex-col text-sm">
      <span className="font-medium">{label}{unit && <span className="text-ardoise/60"> ({unit})</span>}</span>
      <input type="number" inputMode="decimal" step={step} min={min} value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(parseFloat(e.target.value))} className="mt-1 rounded-md border border-beige px-2 py-1.5" />
    </label>
  );
}

function Result({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 rounded-xl bg-vert-clair p-4 text-foret" role="status" aria-live="polite">{children}</div>;
}

const f = (v: number, d = 2) => (Number.isFinite(v) ? v.toLocaleString("fr-FR", { maximumFractionDigits: d }) : "—");

function safe<T>(fn: () => T): T | string {
  try {
    return fn();
  } catch (e) {
    return (e as Error).message;
  }
}

function Conversion() {
  const [g, setG] = useState<c.Grandeur>("surface");
  const units = Object.keys(c.UNITS[g]);
  const [from, setFrom] = useState("ha");
  const [to, setTo] = useState("m2");
  const [v, setV] = useState(1);
  const fromU = units.includes(from) ? from : units[0];
  const toU = units.includes(to) ? to : units[1];
  const table = c.UNITS[g] as Record<string, number>;
  const r = (v * table[fromU]) / table[toU];
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="flex flex-col text-sm"><span className="font-medium">Grandeur</span>
          <select value={g} onChange={(e) => setG(e.target.value as c.Grandeur)} className="mt-1 rounded-md border border-beige px-2 py-1.5">
            <option value="surface">Surface</option><option value="masse">Masse</option><option value="volume">Volume</option>
          </select>
        </label>
        <Num label="Valeur" value={v} onChange={setV} />
        <label className="flex flex-col text-sm"><span className="font-medium">De</span>
          <select value={fromU} onChange={(e) => setFrom(e.target.value)} className="mt-1 rounded-md border border-beige px-2 py-1.5">{units.map((u) => <option key={u}>{u}</option>)}</select>
        </label>
        <label className="flex flex-col text-sm"><span className="font-medium">Vers</span>
          <select value={toU} onChange={(e) => setTo(e.target.value)} className="mt-1 rounded-md border border-beige px-2 py-1.5">{units.map((u) => <option key={u}>{u}</option>)}</select>
        </label>
      </div>
      <Result>{f(v, 6)} {fromU} = <strong>{f(r, 6)} {toU}</strong></Result>
    </div>
  );
}

function Surface() {
  const [txt, setTxt] = useState("45.0000, 2.0000\n45.0009, 2.0000\n45.0009, 2.0013\n45.0000, 2.0013");
  const pts = txt.split("\n").map((l) => l.split(/[,;\s]+/).filter(Boolean).map(Number)).filter((p) => p.length === 2 && p.every(Number.isFinite)) as [number, number][];
  const valid = pts.every(([lat, lon]) => Math.abs(lat) <= 90 && Math.abs(lon) <= 180);
  const a = valid ? c.polygonAreaM2(pts) : NaN;
  return (
    <div>
      <label className="flex flex-col text-sm">
        <span className="font-medium">Sommets de la parcelle : une ligne par point, « latitude, longitude » en degrés décimaux</span>
        <textarea rows={6} value={txt} onChange={(e) => setTxt(e.target.value)} className="mt-1 rounded-md border border-beige p-2 font-mono text-sm" />
      </label>
      <Result>
        {pts.length < 3 ? "Saisissez au moins 3 points." : !valid ? "Coordonnées hors limites." : <>{pts.length} points — surface : <strong>{f(a / 10_000, 4)} ha</strong> ({f(a, 0)} m²)</>}
      </Result>
      <p className="mt-2 text-xs text-ardoise/70">Calcul par projection locale et formule du lacet : adapté à une parcelle. Les points sont traités dans votre navigateur et ne sont pas envoyés.</p>
    </div>
  );
}

function Volume() {
  const [forme, setForme] = useState<"cyl" | "box">("cyl");
  const [d, setD] = useState(3);
  const [h, setH] = useState(2);
  const [l, setL] = useState(5);
  const [w, setW] = useState(3);
  const v = forme === "cyl" ? c.cylinderVolumeL(d, h) : c.boxVolumeL(l, w, h);
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4">
        <label className="flex flex-col text-sm"><span className="font-medium">Forme</span>
          <select value={forme} onChange={(e) => setForme(e.target.value as "cyl" | "box")} className="mt-1 rounded-md border border-beige px-2 py-1.5"><option value="cyl">Cylindrique</option><option value="box">Rectangulaire</option></select>
        </label>
        {forme === "cyl" ? <Num label="Diamètre" unit="m" value={d} onChange={setD} /> : <><Num label="Longueur" unit="m" value={l} onChange={setL} /><Num label="Largeur" unit="m" value={w} onChange={setW} /></>}
        <Num label="Hauteur utile" unit="m" value={h} onChange={setH} />
      </div>
      <Result>Volume : <strong>{f(v, 0)} L</strong> soit {f(v / 1000, 2)} m³</Result>
    </div>
  );
}

function Rendement() {
  const [p, setP] = useState(85);
  const [s, setS] = useState(12);
  const r = safe(() => c.yieldQHa(p, s));
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2"><Num label="Production récoltée" unit="t" value={p} onChange={setP} /><Num label="Surface" unit="ha" value={s} onChange={setS} /></div>
      <Result>{typeof r === "string" ? r : <>Rendement : <strong>{f(r, 1)} q/ha</strong> ({f(r / 10, 2)} t/ha)</>}</Result>
    </div>
  );
}

function Semis() {
  const [d, setD] = useState(250);
  const [pmg, setPmg] = useState(45);
  const [lev, setLev] = useState(90);
  const [surf, setSurf] = useState(10);
  const r = safe(() => c.seedRateKgHa(d, pmg, lev / 100));
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Num label="Densité visée" unit="plantes/m²" value={d} onChange={setD} />
        <Num label="PMG" unit="g" value={pmg} onChange={setPmg} />
        <Num label="Levée attendue" unit="%" value={lev} onChange={setLev} />
        <Num label="Surface" unit="ha" value={surf} onChange={setSurf} />
      </div>
      <Result>{typeof r === "string" ? r : <>Dose : <strong>{f(r, 1)} kg/ha</strong> — soit {f((r * surf) / 1000, 2)} t pour {f(surf)} ha</>}</Result>
      <p className="mt-2 text-xs text-ardoise/70">Formule : densité × PMG / (100 × taux de levée). Le PMG figure sur l&apos;étiquette du lot de semences ; les densités conseillées dépendent de la culture, de la date et du sol (instituts techniques).</p>
    </div>
  );
}

function Irrigation() {
  const [kc, setKc] = useState(1.1);
  const [et0, setEt0] = useState(35);
  const [pluie, setPluie] = useState(10);
  const [eff, setEff] = useState(85);
  const [surf, setSurf] = useState(5);
  const e = c.etc(kc, et0);
  const need = safe(() => c.irrigationNeedMm(e, pluie, eff / 100));
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-5">
        <Num label="Kc de la culture" value={kc} onChange={setKc} />
        <Num label="ET0 de la période" unit="mm" value={et0} onChange={setEt0} />
        <Num label="Pluie efficace" unit="mm" value={pluie} onChange={setPluie} />
        <Num label="Efficience" unit="%" value={eff} onChange={setEff} />
        <Num label="Surface" unit="ha" value={surf} onChange={setSurf} />
      </div>
      <Result>
        ETc = Kc × ET0 = <strong>{f(e, 1)} mm</strong>.{" "}
        {typeof need === "string" ? need : <>Besoin brut : <strong>{f(need, 1)} mm</strong>, soit {f(c.mmToM3PerHa(need), 0)} m³/ha et {f(c.mmToM3PerHa(need) * surf, 0)} m³ pour {f(surf)} ha.</>}
      </Result>
      <p className="mt-2 text-xs text-ardoise/70">L&apos;ET0 peut être obtenue dans la page Météo (Open-Meteo) ou auprès de Météo-France. Les coefficients Kc par stade sont publiés notamment dans le guide FAO-56 et par les instituts techniques. Ce calcul ne tient pas compte de la réserve du sol.</p>
    </div>
  );
}

function Marge() {
  const [y, setY] = useState(70);
  const [p, setP] = useState(200);
  const [aid, setAid] = useState(0);
  const [ch, setCh] = useState(600);
  const base = { yieldQHa: y, pricePerT: p, aidPerHa: aid, opCostsPerHa: ch };
  const m = c.grossMargin(base);
  const sc = c.marginScenarios(base);
  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-4">
        <Num label="Rendement" unit="q/ha" value={y} onChange={setY} />
        <Num label="Prix de vente" unit="€/t" value={p} onChange={setP} />
        <Num label="Aides" unit="€/ha" value={aid} onChange={setAid} />
        <Num label="Charges opérationnelles" unit="€/ha" value={ch} onChange={setCh} />
      </div>
      <Result>Produit brut : <strong>{f(m.productPerHa, 0)} €/ha</strong> — Marge brute : <strong>{f(m.marginPerHa, 0)} €/ha</strong></Result>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="text-left text-xs text-ardoise/70">Scénarios : marge brute (€/ha) si le prix ou le rendement varie</caption>
          <thead><tr className="border-b border-beige text-left"><th scope="col" className="p-2">Variation</th><th scope="col" className="p-2 text-right">Prix</th><th scope="col" className="p-2 text-right">Rendement</th></tr></thead>
          <tbody>{sc.map((s) => <tr key={s.variation} className="border-b border-beige/60"><th scope="row" className="p-2 text-left font-normal">{s.variation > 0 ? "+" : ""}{s.variation * 100} %</th><td className="p-2 text-right tabular-nums">{f(s.prix, 0)}</td><td className="p-2 text-right tabular-nums">{f(s.rendement, 0)}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-ardoise/70">Valeurs saisies par vous : aucun prix ni rendement n&apos;est fourni par AgriTerre. La marge brute n&apos;inclut ni charges de structure, ni main-d&apos;œuvre, ni fermage.</p>
    </div>
  );
}

function Doses() {
  const [dose, setDose] = useState(1);
  const [bouillie, setBouillie] = useState(150);
  const [surf, setSurf] = useState(8);
  const [engrais, setEngrais] = useState(200);
  const [teneur, setTeneur] = useState(27);
  const m = c.sprayMix(dose, bouillie, surf);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold">Préparation de bouillie</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <Num label="Dose du produit" unit="L/ha" value={dose} onChange={setDose} />
          <Num label="Volume de bouillie" unit="L/ha" value={bouillie} onChange={setBouillie} />
          <Num label="Surface" unit="ha" value={surf} onChange={setSurf} />
        </div>
        <Result>Produit : <strong>{f(m.produitL)} L</strong> dans <strong>{f(m.bouillieL, 0)} L</strong> de bouillie.</Result>
        <p className="mt-2 text-xs text-ardoise/70">Respectez toujours la dose homologuée et les conditions d&apos;emploi indiquées sur l&apos;étiquette (base E-Phy de l&apos;ANSES).</p>
      </div>
      <div>
        <h3 className="font-semibold">Unités fertilisantes</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <Num label="Dose d'engrais" unit="kg/ha" value={engrais} onChange={setEngrais} />
          <Num label="Teneur en élément" unit="%" value={teneur} onChange={setTeneur} />
        </div>
        <Result>Apport : <strong>{f(c.nutrientSupplyKgHa(engrais, teneur), 1)} kg/ha</strong> d&apos;élément (ex. N).</Result>
      </div>
    </div>
  );
}

const TABS = [
  { id: "conversion", label: "Conversions", C: Conversion },
  { id: "surface", label: "Surface GPS", C: Surface },
  { id: "volume", label: "Volume de cuve", C: Volume },
  { id: "rendement", label: "Rendement", C: Rendement },
  { id: "semis", label: "Dose de semis", C: Semis },
  { id: "irrigation", label: "Irrigation (ETc)", C: Irrigation },
  { id: "marge", label: "Marge et scénarios", C: Marge },
  { id: "doses", label: "Bouillie et fertilisation", C: Doses },
];

export function Calculators() {
  const [tab, setTab] = useState(TABS[0].id);
  const Active = TABS.find((t) => t.id === tab)!.C;
  return (
    <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
      <div role="tablist" aria-orientation="vertical" className="flex gap-2 overflow-x-auto md:flex-col">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm ${tab === t.id ? "bg-foret text-creme" : "bg-white hover:bg-vert-clair"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="rounded-2xl border border-beige bg-white p-5">
        <Active />
      </div>
    </div>
  );
}
