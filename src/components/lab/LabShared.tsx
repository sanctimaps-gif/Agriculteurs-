"use client";

import { useState } from "react";
import { Download, FlaskConical, MapPin } from "lucide-react";
import type { ModelCard } from "@/lib/lab/models";
import { archiveUrl, parseArchive, parseManual, type DailySeries } from "@/lib/lab/weather-archive";
import { useLocal } from "@/lib/local-store";

export const LAB_PROGRESS_KEY = "agriterre:lab-progres";
export type LabProgress = Record<string, { done: string; quiz?: number }>;

export function SimulationBadge() {
  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-beige px-3 py-1 text-xs font-semibold text-terre">
      <FlaskConical className="h-4 w-4" aria-hidden /> Simulation pédagogique — pas une analyse ni une prévision réelle
    </p>
  );
}

export function ModelCardView({ model }: { model: ModelCard }) {
  return (
    <details className="mt-6 rounded-2xl border border-beige bg-white p-4 text-sm">
      <summary className="cursor-pointer font-semibold">Le modèle : variables, hypothèses, équations, sources et limites</summary>
      <p className="mt-2"><strong>{model.name}</strong> — niveau de précision : {model.precision}.</p>
      <h3 className="mt-3 font-semibold">Variables</h3>
      <ul className="list-disc pl-5">{model.variables.map((v) => <li key={v.code}>{v.label} ({v.unit})</li>)}</ul>
      <h3 className="mt-3 font-semibold">Hypothèses</h3>
      <ul className="list-disc pl-5">{model.hypotheses.map((h) => <li key={h}>{h}</li>)}</ul>
      <h3 className="mt-3 font-semibold">Équations et règles</h3>
      <ul className="list-disc pl-5 font-mono text-xs">{model.equations.map((h) => <li key={h}>{h}</li>)}</ul>
      <h3 className="mt-3 font-semibold">Domaine de validité</h3>
      <p>{model.validity}</p>
      <h3 className="mt-3 font-semibold">Limites</h3>
      <ul className="list-disc pl-5">{model.limits.map((h) => <li key={h}>{h}</li>)}</ul>
      <h3 className="mt-3 font-semibold">Sources scientifiques</h3>
      <ul className="list-disc pl-5">{model.sources.map((s) => <li key={s.citation}>{s.url ? <a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.citation}</a> : s.citation}</li>)}</ul>
    </details>
  );
}

/** Compte rendu d'expérience téléchargeable (Markdown), avec modèle et sources. */
export function ReportButton({ title, model, inputs, outputs }: { title: string; model: ModelCard; inputs: Record<string, string | number>; outputs: Record<string, string | number> }) {
  function download() {
    const md = `# Compte rendu — ${title}\n\nDate : ${new Date().toLocaleString("fr-FR")}\n\n> Simulation pédagogique AgriTerre : résultats théoriques, pas une analyse ni une prévision réelle.\n\n## Paramètres\n${Object.entries(inputs).map(([k, v]) => `- ${k} : ${v}`).join("\n")}\n\n## Résultats simulés\n${Object.entries(outputs).map(([k, v]) => `- ${k} : ${v}`).join("\n")}\n\n## Modèle\n${model.name}\n\n${model.equations.map((e) => `- ${e}`).join("\n")}\n\n## Hypothèses\n${model.hypotheses.map((e) => `- ${e}`).join("\n")}\n\n## Limites\n${model.limits.map((e) => `- ${e}`).join("\n")}\n\n## Sources\n${model.sources.map((s) => `- ${s.citation}${s.url ? ` ${s.url}` : ""}`).join("\n")}\n\n## Mes observations\n\n(à compléter)\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([md], { type: "text/markdown" }));
    a.download = `compte-rendu-${model.id}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <button type="button" onClick={download} className="inline-flex items-center gap-1 rounded-full border border-ardoise/20 bg-white px-3 py-1.5 text-sm">
      <Download className="h-4 w-4" aria-hidden /> Télécharger le compte rendu
    </button>
  );
}

export interface QuizQuestion { q: string; options: string[]; answer: number; explanation: string }

export function Quiz({ id, questions }: { id: string; questions: QuizQuestion[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(questions.map(() => null));
  const [progress, setProgress] = useLocal<LabProgress>(LAB_PROGRESS_KEY, {});
  const done = picked.every((p) => p !== null);
  const score = picked.filter((p, i) => p === questions[i].answer).length;
  return (
    <section className="mt-6 rounded-2xl border border-beige bg-white p-4" aria-labelledby={`quiz-${id}`}>
      <h2 id={`quiz-${id}`} className="text-lg">Vérifier ce que j&apos;ai compris</h2>
      <ol className="mt-3 space-y-4">
        {questions.map((qq, i) => (
          <li key={i}>
            <p className="font-semibold">{i + 1}. {qq.q}</p>
            <div className="mt-1 flex flex-wrap gap-2" role="radiogroup" aria-label={qq.q}>
              {qq.options.map((o, j) => {
                const chosen = picked[i] === j;
                const show = picked[i] !== null;
                return (
                  <button key={j} type="button" role="radio" aria-checked={chosen} disabled={show}
                    onClick={() => setPicked((p) => p.map((x, k) => (k === i ? j : x)))}
                    className={`rounded-full border px-3 py-1 text-sm ${show && j === qq.answer ? "border-agri bg-vert-clair" : chosen ? "border-red-400 bg-red-50" : "border-ardoise/20"}`}>
                    {o}
                  </button>
                );
              })}
            </div>
            {picked[i] !== null && <p className="mt-1 text-sm text-ardoise/85">{picked[i] === qq.answer ? "✔ Exact. " : "✘ Pas tout à fait. "}{qq.explanation}</p>}
          </li>
        ))}
      </ol>
      {done && (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <strong>Score : {score} / {questions.length}</strong>
          <button type="button" className="rounded-full bg-agri px-3 py-1.5 font-semibold text-white"
            onClick={() => setProgress({ ...progress, [id]: { done: new Date().toISOString(), quiz: score / questions.length } })}>
            {progress[id] ? "Mettre à jour ma progression" : "Enregistrer dans ma progression"}
          </button>
          {progress[id] && <span className="text-ardoise/70">Enregistré sur cet appareil.</span>}
        </div>
      )}
    </section>
  );
}

/** Choix d'un lieu et d'une période, puis récupération des données passées (ou saisie manuelle). */
export function WeatherInput({ onData, defaultStart, defaultEnd }: { onData: (d: DailySeries, label: string) => void; defaultStart: string; defaultEnd: string }) {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState<{ name: string; admin1?: string; latitude: number; longitude: number }[]>([]);
  const [place, setPlace] = useState<{ label: string; lat: number; lon: number } | null>(null);
  const [start, setStart] = useState(defaultStart);
  const [end, setEnd] = useState(defaultEnd);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const input = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setErr(null);
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=fr`);
      setPlaces((await r.json()).results ?? []);
    } catch {
      setErr("Recherche de lieu indisponible.");
    }
  }
  async function load() {
    if (!place) return;
    setBusy(true);
    setErr(null);
    try {
      const url = archiveUrl(place.lat, place.lon, start, end);
      const r = await fetch(url);
      onData(parseArchive(await r.json(), url), place.label);
    } catch (x) {
      setErr(`${x instanceof Error ? x.message : String(x)} — vous pouvez saisir vos propres données ci-dessous.`);
    } finally {
      setBusy(false);
    }
  }
  function useManual() {
    try {
      onData(parseManual(manual), "données saisies");
      setErr(null);
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
    }
  }
  return (
    <div className="rounded-2xl border border-beige bg-white p-4 text-sm">
      <form onSubmit={search} className="flex flex-wrap items-end gap-2">
        <label>Commune<br /><input className={input} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ex. Chartres" /></label>
        <button className="rounded-full border border-ardoise/20 px-3 py-1.5" type="submit"><MapPin className="mr-1 inline h-4 w-4" aria-hidden />Chercher</button>
      </form>
      {places.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {places.map((p) => {
            const label = `${p.name}${p.admin1 ? ` (${p.admin1})` : ""}`;
            return <button key={`${p.latitude}${p.longitude}`} type="button" onClick={() => { setPlace({ label, lat: p.latitude, lon: p.longitude }); setPlaces([]); }} className="rounded-full bg-vert-clair px-3 py-1">{label}</button>;
          })}
        </div>
      )}
      {place && <p className="mt-2">Lieu : <strong>{place.label}</strong> (coordonnées arrondies à 0,01°)</p>}
      <div className="mt-2 flex flex-wrap items-end gap-2">
        <label>Du<br /><input type="date" className={input} value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>Au<br /><input type="date" className={input} value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <button type="button" disabled={!place || busy} onClick={load} className="rounded-full bg-foret px-4 py-1.5 font-semibold text-white disabled:opacity-50">{busy ? "Chargement…" : "Charger les données passées"}</button>
      </div>
      <p className="mt-2 text-xs text-ardoise/70">Source : Open-Meteo, API historique (réanalyses ERA5 de Copernicus) — des estimations sur une maille de plusieurs kilomètres, pas des mesures de station.</p>
      {err && <p className="mt-2 text-red-800" role="alert">{err}</p>}
      <details className="mt-2">
        <summary className="cursor-pointer">Ou saisir mes propres données (station, relevés…)</summary>
        <textarea className={`${input} mt-2 h-24 w-full font-mono text-xs`} value={manual} onChange={(e) => setManual(e.target.value)} placeholder={"date;tmax;tmin;pluie;et0\n2025-04-01;15,5;4;0;2,1"} />
        <button type="button" onClick={useManual} className="mt-1 rounded-full border border-ardoise/20 px-3 py-1.5">Utiliser ces données</button>
      </details>
    </div>
  );
}
