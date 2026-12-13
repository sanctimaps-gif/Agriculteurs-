"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { KEYS, useLocal } from "@/lib/local-store";
import { CROP_CALENDARS, MONTHS, PHASE_STYLE, toIcs, type PersonalEvent, type PhaseKind } from "@/lib/calendar/calendar";

export function CropCalendar() {
  const [q, setQ] = useState("");
  const [kinds, setKinds] = useState<PhaseKind[]>(["semis", "floraison", "entretien", "recolte"]);
  const [mine, setMine] = useLocal<string[]>("agriterre:calendrier-cultures", []);
  const [onlyMine, setOnlyMine] = useState(false);
  const [events, setEvents] = useLocal<PersonalEvent[]>("agriterre:calendrier-evenements", []);
  const [ev, setEv] = useState({ date: new Date().toISOString().slice(0, 10), title: "", note: "", reminder: "" });
  const [farm] = useLocal<{ parcelles?: { id: string; nom: string }[]; interventions?: { id: string; date: string; parcelleId: string; type: string; produit: string }[] }>(KEYS.farm, {});
  const [withFarm, setWithFarm] = useState(true);
  const interventions = (farm.interventions ?? []).map((i) => ({ id: `carnet-${i.id}`, date: i.date, title: `${i.type} — ${farm.parcelles?.find((p) => p.id === i.parcelleId)?.nom ?? "parcelle"}`, note: i.produit ? `Carnet d'exploitation : ${i.produit}` : "Carnet d'exploitation", reminderDays: null }));
  const month = new Date().getMonth() + 1;
  const rows = CROP_CALENDARS.filter((c) => (!onlyMine || mine.includes(c.name)) && (!q || c.name.toLowerCase().includes(q.toLowerCase())));
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";

  function exportIcs() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toIcs(withFarm ? [...events, ...interventions] : events)], { type: "text/calendar;charset=utf-8" }));
    a.download = "agriterre-calendrier.ics"; a.click(); URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2" role="search">
        <input aria-label="Rechercher une culture" placeholder="Rechercher une culture…" className={`${sel} flex-1`} value={q} onChange={(e) => setQ(e.target.value)} />
        {(Object.keys(PHASE_STYLE) as PhaseKind[]).map((k) => (
          <label key={k} className="flex items-center gap-1 text-sm"><input type="checkbox" checked={kinds.includes(k)} onChange={(e) => setKinds(e.target.checked ? [...kinds, k] : kinds.filter((x) => x !== k))} /><span className="inline-block h-3 w-3 rounded-sm" style={{ background: PHASE_STYLE[k].color }} aria-hidden="true" />{PHASE_STYLE[k].label}</label>
        ))}
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} /> Mes cultures</label>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-beige bg-white p-3">
        <table className="w-full min-w-[720px] border-separate border-spacing-y-1 text-xs">
          <caption className="sr-only">Périodes indicatives par culture et par mois</caption>
          <thead><tr><th className="w-48 text-left">Culture</th>{MONTHS.map((m, i) => <th key={m} scope="col" className={`font-medium ${i + 1 === month ? "text-agri underline" : ""}`}>{m}</th>)}</tr></thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.name}>
                <th scope="row" className="pr-2 text-left font-normal">
                  <label className="flex items-center gap-1"><input type="checkbox" aria-label={`Ajouter ${c.name} à mes cultures`} checked={mine.includes(c.name)} onChange={(e) => setMine(e.target.checked ? [...mine, c.name] : mine.filter((x) => x !== c.name))} />
                    <Link className="underline" href={`/encyclopedie/cultures/${c.slug}`}>{c.name}</Link></label>
                  <span className="block text-[10px] text-ardoise/60">{c.territory}</span>
                </th>
                {MONTHS.map((m, i) => {
                  const ph = c.phases.filter((p) => kinds.includes(p.kind) && p.months.includes(i + 1));
                  return (
                    <td key={m} className="h-7 p-0">
                      <div className="flex h-full flex-col gap-px" title={ph.map((p) => p.label).join(", ")}>
                        {ph.map((p) => <span key={p.label} className="flex-1 rounded-sm" style={{ background: PHASE_STYLE[p.kind].color }}><span className="sr-only">{p.label}</span></span>)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-ardoise/70">Calendrier <strong>indicatif</strong>, transcrit des fiches cultures d&apos;AgriTerre : les dates réelles dépendent de la région, du climat de l&apos;année, de la variété et du sol. Ce n&apos;est ni une recommandation ni une échéance officielle.</p>
      </div>

      <section className="rounded-2xl border border-beige bg-white p-4">
        <h2 className="text-xl font-semibold">Mes événements et rappels</h2>
        <form className="mt-2 flex flex-wrap items-end gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); if (!ev.title.trim()) return; setEvents([...events, { id: crypto.randomUUID(), date: ev.date, title: ev.title.trim().slice(0, 120), note: ev.note.slice(0, 500), reminderDays: ev.reminder === "" ? null : Number(ev.reminder) }].sort((a, b) => a.date.localeCompare(b.date))); setEv({ ...ev, title: "", note: "" }); }}>
          <label>Date<br /><input type="date" required className={sel} value={ev.date} onChange={(e) => setEv({ ...ev, date: e.target.value })} /></label>
          <label className="flex-1">Intitulé<br /><input required maxLength={120} className={`${sel} w-full`} value={ev.title} onChange={(e) => setEv({ ...ev, title: e.target.value })} /></label>
          <label>Note<br /><input maxLength={500} className={sel} value={ev.note} onChange={(e) => setEv({ ...ev, note: e.target.value })} /></label>
          <label>Rappel<br /><select className={sel} value={ev.reminder} onChange={(e) => setEv({ ...ev, reminder: e.target.value })}><option value="">Aucun</option><option value="1">1 jour avant</option><option value="3">3 jours avant</option><option value="7">7 jours avant</option></select></label>
          <button className="rounded-full bg-agri px-4 py-2 font-semibold text-white">Ajouter</button>
        </form>
        {interventions.length > 0 && (
          <div className="mt-3 rounded-xl bg-vert-clair p-3 text-sm">
            <p className="font-semibold">Interventions de mon <Link className="underline" href="/exploitation">carnet d&apos;exploitation</Link> ({interventions.length})</p>
            <ul className="mt-1 max-h-40 overflow-auto">{interventions.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).map((x) => <li key={x.id}>{new Date(x.date).toLocaleDateString("fr-FR")} — {x.title}</li>)}</ul>
            <label className="mt-1 flex items-center gap-1"><input type="checkbox" checked={withFarm} onChange={(e) => setWithFarm(e.target.checked)} /> Inclure ces interventions dans l&apos;export agenda</label>
          </div>
        )}
        {(events.length > 0 || interventions.length > 0) && (
          <>
            <ul className="mt-3 divide-y divide-beige text-sm">{events.map((x) => (
              <li key={x.id} className="flex items-center gap-2 py-1.5"><span className="w-28 tabular-nums">{new Date(x.date).toLocaleDateString("fr-FR")}</span><span className="flex-1"><strong>{x.title}</strong>{x.note ? ` — ${x.note}` : ""}{x.reminderDays !== null ? ` (rappel J-${x.reminderDays})` : ""}</span>
                <button type="button" aria-label={`Supprimer ${x.title}`} onClick={() => setEvents(events.filter((y) => y.id !== x.id))} className="p-1 text-ardoise/60 hover:text-red-700"><Trash2 size={14} /></button></li>
            ))}</ul>
            <button type="button" onClick={exportIcs} className="mt-2 inline-flex items-center gap-1 rounded-full border border-foret/30 px-3 py-1 text-sm"><Download size={14} /> Exporter vers mon agenda (.ics)</button>
            <p className="mt-1 text-xs text-ardoise/70">Les rappels sont déclenchés par votre application d&apos;agenda après import du fichier ; AgriTerre n&apos;envoie aucune notification.</p>
          </>
        )}
      </section>
    </div>
  );
}
