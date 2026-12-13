"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download, X } from "lucide-react";
import { buildSeriesUrl, parseWorldBank, THEME_LABELS, WB_INDICATORS, getIndicator, type Observation } from "@/lib/data/worldbank";
import { COUNTRY_OPTIONS } from "@/content/data/countries";

/** Palette catégorielle validée (8 teintes, ordre fixe) : jamais plus de 8 séries, jamais de couleur recyclée. */
const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const MAX = SERIES.length;

interface Selected { iso3: string; slot: number }

export function Comparator() {
  const params = useSearchParams();
  const initialIso = (params.get("pays") ?? "FRA,DEU,ESP,EUU").split(",").filter((c) => COUNTRY_OPTIONS.some((o) => o.iso3 === c)).slice(0, MAX);
  const [indicator, setIndicator] = useState(getIndicator(params.get("indicateur") ?? "")?.code ?? "AG.YLD.CREL.KG");
  const [selected, setSelected] = useState<Selected[]>(initialIso.map((iso3, slot) => ({ iso3, slot })));
  const [from, setFrom] = useState(2000);
  const [to, setTo] = useState(new Date().getFullYear() - 1);
  const [state, setState] = useState<{ key: string; obs: Observation[]; updated: string | null; error?: string } | null>(null);
  const [view, setView] = useState<"graphique" | "tableau">("graphique");

  const ind = getIndicator(indicator)!;
  const isoList = selected.map((s) => s.iso3);
  const key = `${indicator}|${isoList.join(";")}|${from}|${to}`;

  useEffect(() => {
    if (!isoList.length) return;
    let cancelled = false;
    fetch(buildSeriesUrl(indicator, isoList, from, to))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((j) => {
        if (cancelled) return;
        const { observations, lastUpdated } = parseWorldBank(j);
        setState({ key, obs: observations, updated: lastUpdated });
      })
      .catch((e: Error) => !cancelled && setState({ key, obs: [], updated: null, error: e.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = isoList.length > 0 && state?.key !== key;
  const obs = useMemo(() => (state?.key === key ? state.obs : []), [state, key]);

  const years = useMemo(() => [...new Set(obs.map((o) => o.year))].sort((a, b) => a - b), [obs]);
  const rows = useMemo(
    () => years.map((y) => Object.fromEntries([["year", y], ...isoList.map((iso) => [iso, obs.find((o) => o.iso3 === iso && o.year === y)?.value ?? null])])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [years, obs],
  );
  const name = (iso: string) => COUNTRY_OPTIONS.find((o) => o.iso3 === iso)?.name ?? iso;
  const fmt = (v: number | null | undefined) => (v === null || v === undefined ? "—" : v.toLocaleString("fr-FR", { maximumFractionDigits: ind.decimals }));

  function add(iso3: string) {
    if (!iso3 || isoList.includes(iso3) || selected.length >= MAX) return;
    const used = new Set(selected.map((s) => s.slot));
    const slot = [...Array(MAX).keys()].find((i) => !used.has(i))!;
    setSelected([...selected, { iso3, slot }]);
  }

  function csv() {
    const head = ["annee", ...isoList.map((i) => `${name(i)} (${i})`)].join(";");
    const body = rows.map((r) => [r.year, ...isoList.map((i) => (r[i] ?? ""))].join(";")).join("\n");
    const meta = `# ${ind.label} (${ind.unit}) — source : Banque mondiale, ${ind.code} — extrait le ${new Date().toISOString().slice(0, 10)}\n`;
    const blob = new Blob([meta + head + "\n" + body], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `agriterre_${ind.code}_${from}-${to}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const themes = Object.keys(THEME_LABELS) as (keyof typeof THEME_LABELS)[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-beige bg-white p-4">
        <label className="flex min-w-64 flex-1 flex-col text-sm">
          <span className="font-semibold">Indicateur</span>
          <select value={indicator} onChange={(e) => setIndicator(e.target.value)} className="mt-1 rounded-md border border-beige px-2 py-1.5">
            {themes.map((t) => (
              <optgroup key={t} label={THEME_LABELS[t]}>
                {WB_INDICATORS.filter((i) => i.theme === t).map((i) => <option key={i.code} value={i.code}>{i.label} ({i.unit})</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="flex flex-col text-sm">
          <span className="font-semibold">De</span>
          <input type="number" min={1960} max={to} value={from} onChange={(e) => setFrom(Math.max(1960, Math.min(to, +e.target.value || 1960)))} className="mt-1 w-24 rounded-md border border-beige px-2 py-1.5" />
        </label>
        <label className="flex flex-col text-sm">
          <span className="font-semibold">À</span>
          <input type="number" min={from} max={new Date().getFullYear()} value={to} onChange={(e) => setTo(Math.max(from, Math.min(new Date().getFullYear(), +e.target.value || from)))} className="mt-1 w-24 rounded-md border border-beige px-2 py-1.5" />
        </label>
        <label className="flex flex-col text-sm">
          <span className="font-semibold">Ajouter un pays ({selected.length}/{MAX})</span>
          <select value="" onChange={(e) => add(e.target.value)} disabled={selected.length >= MAX} className="mt-1 rounded-md border border-beige px-2 py-1.5">
            <option value="">Choisir…</option>
            {COUNTRY_OPTIONS.filter((o) => !isoList.includes(o.iso3)).map((o) => <option key={o.iso3} value={o.iso3}>{o.name}</option>)}
          </select>
        </label>
      </div>

      <ul className="flex flex-wrap gap-2" aria-label="Pays sélectionnés">
        {selected.map((s) => (
          <li key={s.iso3} className="flex items-center gap-2 rounded-full border border-beige bg-white py-1 pl-3 pr-1 text-sm">
            <span className="h-3 w-3 rounded-full" style={{ background: SERIES[s.slot] }} aria-hidden />
            {name(s.iso3)}
            <button type="button" onClick={() => setSelected(selected.filter((x) => x.iso3 !== s.iso3))} className="rounded-full p-1 hover:bg-vert-clair" aria-label={`Retirer ${name(s.iso3)}`}>
              <X className="h-3 w-3" />
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-2">
        <div role="tablist" className="flex rounded-full border border-beige bg-white p-1 text-sm">
          {(["graphique", "tableau"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={`rounded-full px-3 py-1 capitalize ${view === v ? "bg-foret text-creme" : ""}`}>{v}</button>
          ))}
        </div>
        <button type="button" onClick={csv} disabled={!rows.length} className="ml-auto flex items-center gap-1 rounded-full border border-beige bg-white px-3 py-1.5 text-sm disabled:opacity-50">
          <Download className="h-4 w-4" /> CSV
        </button>
      </div>

      <figure className="rounded-2xl border border-beige bg-white p-4">
        <figcaption className="mb-2">
          <p className="font-semibold text-foret">{ind.label}</p>
          <p className="text-xs text-ardoise/70">Unité : {ind.unit}. {ind.note}</p>
        </figcaption>
        {loading && <p className="py-16 text-center text-sm" role="status">Chargement des données de la Banque mondiale…</p>}
        {state?.error && !loading && <p className="py-16 text-center text-sm text-terre" role="alert">Données indisponibles ({state.error}). Aucune valeur n&apos;est affichée à la place.</p>}
        {!loading && !state?.error && !rows.length && <p className="py-16 text-center text-sm">Aucune donnée pour cette sélection.</p>}
        {!loading && rows.length > 0 && view === "graphique" && (
          <div className="h-80 w-full">
            <ResponsiveContainer>
              <LineChart data={rows} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                <CartesianGrid stroke="#E8DFC8" strokeDasharray="0" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#353A35" }} stroke="#cfc6ae" />
                <YAxis tick={{ fontSize: 12, fill: "#353A35" }} stroke="#cfc6ae" width={70} tickFormatter={(v: number) => v.toLocaleString("fr-FR")} />
                <Tooltip formatter={(v) => fmt(v as number)} labelFormatter={(l) => `Année ${l}`} />
                <Legend formatter={(v: string) => <span style={{ color: "#353A35" }}>{name(v)}</span>} />
                {selected.map((s) => (
                  <Line key={s.iso3} dataKey={s.iso3} name={s.iso3} stroke={SERIES[s.slot]} strokeWidth={2} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }} connectNulls={false} isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        {!loading && rows.length > 0 && view === "tableau" && (
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr><th scope="col" className="px-2 py-1 text-left">Année</th>{isoList.map((i) => <th key={i} scope="col" className="px-2 py-1 text-right">{name(i)}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.year as number} className="border-t border-beige/60">
                    <th scope="row" className="px-2 py-1 text-left font-normal">{r.year}</th>
                    {isoList.map((i) => <td key={i} className="px-2 py-1 text-right tabular-nums">{fmt(r[i] as number | null)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-ardoise/70">
          Source : <a className="underline" href={`https://data.worldbank.org/indicator/${ind.code}`} target="_blank" rel="noopener noreferrer">Banque mondiale, {ind.code}</a>
          {state?.updated && ` — base mise à jour le ${state.updated}`}. Valeurs mesurées ou estimées par les organismes nationaux et internationaux selon la méthodologie de la Banque mondiale ; les années sans donnée ne sont pas interpolées.
        </p>
      </figure>
    </div>
  );
}
