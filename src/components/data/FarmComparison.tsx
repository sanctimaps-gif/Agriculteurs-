"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocal } from "@/lib/local-store";
import { compute, type VirtualFarm } from "@/lib/simulator/farm";
import { SIMULATOR_KEY } from "@/components/simulator/Simulator";

const eur = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 0 }) + " €";

/** Passerelle Simulateur → Comparateur : compare des exploitations virtuelles (et leurs scénarios). */
export function FarmComparison() {
  const [farms, , ready] = useLocal<VirtualFarm[]>(SIMULATOR_KEY, []);
  const options = farms.flatMap((f) => [{ key: `${f.id}|base`, label: `${f.name} — base`, f, s: undefined }, ...f.scenarios.map((s) => ({ key: `${f.id}|${s.id}`, label: `${f.name} — ${s.name}`, f, s }))]);
  const [picked, setPicked] = useState<string[]>([]);
  if (!ready) return null;
  if (farms.length === 0) return <p className="text-sm">Aucune exploitation virtuelle sur cet appareil. Créez-en dans le <Link className="underline" href="/simulateur">simulateur</Link> pour les comparer ici.</p>;
  const chosen = (picked.length ? picked : options.slice(0, 2).map((o) => o.key)).map((k) => options.find((o) => o.key === k)).filter(Boolean) as typeof options;
  const rows = chosen.map((o) => ({ o, r: compute(o.f, o.s) }));
  const metrics: [string, (r: ReturnType<typeof compute>) => string][] = [
    ["Surface cultivée", (r) => `${r.areaHa.toLocaleString("fr-FR")} ha`], ["Produit brut", (r) => eur(r.grossProduct)], ["Charges opérationnelles", (r) => eur(r.opCosts)],
    ["Marge brute", (r) => eur(r.grossMargin)], ["Marge brute / ha", (r) => (r.areaHa ? eur(r.grossMargin / r.areaHa) : "—")], ["Amortissements", (r) => eur(r.depreciation)],
    ["Charges de structure", (r) => eur(r.fixedCosts)], ["Résultat simulé", (r) => eur(r.result)],
  ];
  return (
    <div>
      <fieldset className="flex flex-wrap gap-2 text-sm"><legend className="mb-1">Éléments comparés (2 à 4)</legend>
        {options.map((o) => {
          const on = chosen.some((c) => c.key === o.key);
          return <label key={o.key} className={`cursor-pointer rounded-full border px-3 py-1 ${on ? "border-agri bg-vert-clair" : "border-beige"}`}><input type="checkbox" className="sr-only" checked={on} onChange={(e) => { const cur = chosen.map((c) => c.key); setPicked(e.target.checked ? [...cur, o.key].slice(-4) : cur.filter((k) => k !== o.key)); }} />{o.label}</label>;
        })}
      </fieldset>
      <div className="mt-3 overflow-x-auto"><table className="w-full text-sm"><caption className="sr-only">Comparaison des exploitations virtuelles</caption>
        <thead><tr><th className="text-left">Indicateur</th>{rows.map(({ o }) => <th key={o.key} className="text-right">{o.label}</th>)}</tr></thead>
        <tbody>{metrics.map(([l, f]) => <tr key={l} className="border-t border-beige"><th scope="row" className="py-1 text-left font-normal">{l}</th>{rows.map(({ o, r }) => <td key={o.key} className="text-right tabular-nums">{f(r)}</td>)}</tr>)}</tbody>
      </table></div>
      <p className="mt-2 text-xs text-ardoise/70">Méthode : mêmes formules que le simulateur (produit brut − charges opérationnelles = marge brute ; − amortissements linéaires − charges de structure = résultat simulé). Toutes les valeurs sont vos hypothèses ; la comparaison n&apos;a de sens que si elles ont été établies de la même façon.</p>
    </div>
  );
}
