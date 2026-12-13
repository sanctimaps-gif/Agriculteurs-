"use client";

import { useEffect, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download } from "lucide-react";
import { buildSeriesUrl, getIndicator, parseWorldBank, type Observation } from "@/lib/data/worldbank";
import { toCsv } from "@/lib/observatory/indicators";

const AREAS = [{ iso3: "FRA", name: "France", color: "#257de0" }, { iso3: "EUU", name: "Union européenne", color: "#f47230" }, { iso3: "WLD", name: "Monde", color: "#00b894" }];

export function IndicatorSeries({ code }: { code: string }) {
  const ind = getIndicator(code)!;
  const [s, setS] = useState<{ obs: Observation[]; updated: string | null; at: string } | { error: string } | null>(null);
  const [view, setView] = useState<"graphique" | "tableau">("graphique");
  useEffect(() => {
    let off = false;
    fetch(buildSeriesUrl(code, AREAS.map((a) => a.iso3), 1990, new Date().getFullYear()))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((j) => { if (!off) { const p = parseWorldBank(j); setS({ obs: p.observations, updated: p.lastUpdated, at: new Date().toISOString() }); } })
      .catch((e: Error) => !off && setS({ error: e.message }));
    return () => { off = true; };
  }, [code]);
  if (!s) return <p className="text-sm">Chargement des données…</p>;
  if ("error" in s) return <p className="text-sm text-terre">Banque mondiale indisponible ({s.error}) : aucune valeur affichée.</p>;
  const years = [...new Set(s.obs.filter((o) => o.value !== null).map((o) => o.year))].sort();
  const rows = years.map((y) => Object.fromEntries([["annee", y], ...AREAS.map((a) => [a.iso3, s.obs.find((o) => o.iso3 === a.iso3 && o.year === y)?.value ?? null])]));
  const fmt = (v: number | null | undefined) => (v == null ? "—" : v.toLocaleString("fr-FR", { maximumFractionDigits: ind.decimals }));
  function exportCsv() {
    if (!s || "error" in s) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + toCsv(ind, s.obs, { lastUpdated: s.updated, fetchedAt: s.at })], { type: "text/csv;charset=utf-8" }));
    a.download = `agriterre-${code}.csv`; a.click(); URL.revokeObjectURL(a.href);
  }
  return (
    <div className="rounded-2xl border border-beige bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Affichage" className="flex gap-1">
          {(["graphique", "tableau"] as const).map((v) => <button key={v} role="tab" aria-selected={view === v} type="button" onClick={() => setView(v)} className={`rounded-full px-3 py-1 text-sm ${view === v ? "bg-foret text-white" : "border border-foret/30"}`}>{v === "graphique" ? "Graphique" : "Tableau"}</button>)}
        </div>
        <span className="flex-1" />
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1 rounded-full border border-foret/30 px-3 py-1 text-sm"><Download size={14} /> CSV avec métadonnées</button>
      </div>
      {years.length === 0 ? <p className="mt-3 text-sm">Pas de donnée publiée pour ces zones.</p> : view === "graphique" ? (
        <div className="mt-3 h-80">
          <ResponsiveContainer>
            <LineChart data={rows} margin={{ left: 8, right: 8 }}>
              <CartesianGrid stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="annee" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => Number(v).toLocaleString("fr-FR", { notation: "compact" })} label={{ value: ind.unit, angle: -90, position: "insideLeft", fontSize: 11 }} />
              <Tooltip formatter={(v) => fmt(Number(v))} />
              <Legend />
              {AREAS.map((a) => <Line key={a.iso3} type="monotone" dataKey={a.iso3} name={a.name} stroke={a.color} strokeWidth={2} dot={false} connectNulls={false} />)}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-3 max-h-96 overflow-auto"><table className="w-full text-sm"><thead><tr><th className="text-left">Année</th>{AREAS.map((a) => <th key={a.iso3} className="text-right">{a.name}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.annee as number}><td>{r.annee}</td>{AREAS.map((a) => <td key={a.iso3} className="text-right tabular-nums">{fmt(r[a.iso3] as number | null)}</td>)}</tr>)}</tbody></table></div>
      )}
      <p className="mt-2 text-xs text-ardoise/70">Source : Banque mondiale (CC BY 4.0) · mise à jour de la source : {s.updated ?? "non indiquée"} · consulté le {new Date(s.at).toLocaleString("fr-FR")}. Les agrégats « Union européenne » et « Monde » sont calculés par la Banque mondiale.</p>
    </div>
  );
}
