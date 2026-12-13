"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Trash2 } from "lucide-react";
import { KEYS, useLocal, type PageRef } from "@/lib/local-store";
import { LAB_PROGRESS_KEY, type LabProgress } from "@/components/lab/LabShared";
import { EMPTY_PROFILE, INTERESTS, PATHS, STEP_LABEL, pathProgress, recommend, stepDone, type Interest, type LearningProfile } from "@/lib/learning/paths";

interface NoteItem { id: string; kind: "note" | "ressource" | "question" | "projet"; title: string; url?: string; text: string; at: string }
const KIND_LABEL = { note: "Note", ressource: "Ressource", question: "Question", projet: "Projet" } as const;

export function Learning({ videos = [] }: { videos?: { id: string; titre: string; parcours: string[] }[] }) {
  const [profile, setProfile] = useLocal<LearningProfile>("agriterre:parcours-profil", EMPTY_PROFILE);
  const [manualArr, setManual] = useLocal<string[]>("agriterre:parcours-etapes", []);
  const [visitedLog, setVisitedLog] = useLocal<string[]>("agriterre:parcours-visites", []);
  const [history] = useLocal<PageRef[]>(KEYS.history, []);
  const [favorites] = useLocal<PageRef[]>(KEYS.favorites, []);
  const [quizzes] = useLocal<LabProgress>(LAB_PROGRESS_KEY, {});
  const [notes, setNotes] = useLocal<NoteItem[]>("agriterre:carnet", []);
  const [open, setOpen] = useState<string | null>(null);
  const [n, setN] = useState({ kind: "note" as NoteItem["kind"], title: "", url: "", text: "" });

  // L'historique ne garde que 50 pages : on mémorise durablement celles qui appartiennent à un parcours.
  const stepHrefs = new Set(PATHS.flatMap((p) => p.steps.map((s) => s.href)));
  const fresh = history.map((h) => h.path).filter((h) => stepHrefs.has(h) && !visitedLog.includes(h));
  const freshKey = fresh.join("|");
  useEffect(() => { if (freshKey) setVisitedLog((v) => [...new Set([...v, ...freshKey.split("|")])]); }, [freshKey, setVisitedLog]);
  const visited = new Set([...visitedLog, ...fresh]);
  const manual = new Set(manualArr);
  const progress = PATHS.map((p) => ({ p, ...pathProgress(p, visited, quizzes, manual) }));
  const recos = recommend(profile);
  const quizList = Object.entries(quizzes);
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-beige bg-white p-4">
        <h2 className="text-xl font-semibold">Mon profil d&apos;apprentissage <span className="text-xs font-normal text-ardoise/70">(facultatif, sur cet appareil)</span></h2>
        <div className="mt-2 flex flex-wrap gap-3 text-sm">
          <label>Niveau<br /><select className={sel} value={profile.level} onChange={(e) => setProfile({ ...profile, level: e.target.value as LearningProfile["level"] })}><option value="">—</option><option value="decouverte">Découverte</option><option value="approfondissement">Approfondissement</option></select></label>
          <label>Temps disponible<br /><select className={sel} value={profile.minutesPerWeek ?? ""} onChange={(e) => setProfile({ ...profile, minutesPerWeek: e.target.value ? Number(e.target.value) : null })}><option value="">—</option><option value="30">30 min / semaine</option><option value="60">1 h / semaine</option><option value="180">3 h / semaine</option></select></label>
          <label className="flex-1">Mon objectif<br /><input maxLength={200} className={`${sel} w-full`} value={profile.goal} onChange={(e) => setProfile({ ...profile, goal: e.target.value })} placeholder="Ex. : préparer mon orientation, comprendre la PAC…" /></label>
        </div>
        <fieldset className="mt-3"><legend className="text-sm">Centres d&apos;intérêt</legend>
          <div className="mt-1 flex flex-wrap gap-2">{(Object.keys(INTERESTS) as Interest[]).map((k) => (
            <label key={k} className={`cursor-pointer rounded-full border px-3 py-1 text-sm ${profile.interests.includes(k) ? "border-agri bg-vert-clair" : "border-beige"}`}>
              <input type="checkbox" className="sr-only" checked={profile.interests.includes(k)} onChange={(e) => setProfile({ ...profile, interests: e.target.checked ? [...profile.interests, k] : profile.interests.filter((x) => x !== k) })} />{INTERESTS[k]}
            </label>))}
          </div>
        </fieldset>
        {recos.length > 0 && <p className="mt-3 text-sm">Parcours suggérés : {recos.slice(0, 3).map((p, i) => <span key={p.id}>{i > 0 && " · "}<a className="underline" href={`#${p.id}`} onClick={() => setOpen(p.id)}>{p.title}</a></span>)}</p>}
      </section>

      <section>
        <h2 className="text-xl font-semibold">Parcours</h2>
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {progress.map(({ p, done, total, finished }) => (
            <li key={p.id} id={p.id} className="rounded-2xl border border-beige bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div><p className="text-xs text-terre">{p.level === "decouverte" ? "Découverte" : "Approfondissement"} · {total} étapes</p><h3 className="text-lg font-semibold">{p.title}</h3></div>
                <span className={`rounded-full px-2 py-0.5 text-xs ${finished ? "bg-agri text-white" : done ? "bg-beige" : "bg-vert-clair"}`}>{finished ? "Terminé" : done ? `${done}/${total}` : "À commencer"}</span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-vert-clair" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label={`Progression : ${done} sur ${total}`}><div className="h-full rounded-full bg-agri" style={{ width: `${(done / total) * 100}%` }} /></div>
              <button type="button" className="mt-2 text-sm font-semibold text-agri underline" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? "Masquer" : "Voir les étapes"}</button>
              {open === p.id && (
                <div className="mt-2 text-sm">
                  <p className="text-xs">Objectifs : {p.objectives.join(" ; ")}</p>
                  <ol className="mt-2 space-y-1">{p.steps.map((s) => {
                    const ok = stepDone(s, visited, quizzes, manual);
                    return (
                      <li key={s.href} className="flex items-center gap-2">
                        <button type="button" aria-label={ok ? `Marquer « ${s.title} » comme non fait` : `Marquer « ${s.title} » comme fait`} onClick={() => setManual(manual.has(s.href) ? manualArr.filter((x) => x !== s.href) : [...manualArr, s.href])}>{ok ? <CheckCircle2 size={18} className="text-agri" /> : <Circle size={18} className="text-ardoise/40" />}</button>
                        <span className="w-20 text-xs text-ardoise/70">{STEP_LABEL[s.kind]}</span>
                        <Link className="underline" href={s.href}>{s.title}</Link>
                        {s.quizId && <span className="text-xs text-ardoise/70">{quizzes[s.quizId]?.quiz !== undefined ? `quiz ${Math.round(quizzes[s.quizId].quiz! * 100)} %` : "avec quiz"}</span>}
                      </li>
                    );
                  })}</ol>
                  {videos.some((v) => v.parcours.includes(p.id)) && <p className="mt-2 text-xs">Vidéos associées : {videos.filter((v) => v.parcours.includes(p.id)).map((v, i) => <span key={v.id}>{i > 0 && " · "}<Link className="underline" href={`/videotheque#${v.id}`}>{v.titre}</Link></span>)}</p>}
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-beige bg-white p-4 text-sm">
        <h2 className="text-xl font-semibold">Ma progression</h2>
        <dl className="mt-2 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-vert-clair p-3"><dt className="text-xs">Parcours commencés</dt><dd className="text-xl font-semibold">{progress.filter((x) => x.started).length}</dd></div>
          <div className="rounded-xl bg-vert-clair p-3"><dt className="text-xs">Parcours terminés</dt><dd className="text-xl font-semibold">{progress.filter((x) => x.finished).length}</dd></div>
          <div className="rounded-xl bg-vert-clair p-3"><dt className="text-xs">Quiz enregistrés</dt><dd className="text-xl font-semibold">{quizList.length}</dd></div>
          <div className="rounded-xl bg-vert-clair p-3"><dt className="text-xs">Favoris</dt><dd className="text-xl font-semibold">{favorites.length}</dd></div>
        </dl>
        {quizList.length > 0 && <ul className="mt-3 list-disc pl-5">{quizList.map(([id, q]) => <li key={id}>{id} : {q.quiz !== undefined ? `${Math.round(q.quiz * 100)} %` : "fait"} ({new Date(q.done).toLocaleDateString("fr-FR")})</li>)}</ul>}
        <p className="mt-3 text-xs text-ardoise/70">Certificats : AgriTerre ne délivre d&apos;attestation que pour une réussite vérifiée par le serveur (compte et base de données requis, table <code>user_certificates</code> en lecture seule pour l&apos;utilisateur) — <strong>en attente de configuration externe</strong>. Les résultats enregistrés sur cet appareil ne constituent pas une certification.</p>
      </section>

      <section className="rounded-2xl border border-beige bg-white p-4">
        <h2 className="text-xl font-semibold">Mon carnet <span className="text-xs font-normal text-ardoise/70">(sur cet appareil)</span></h2>
        <form className="mt-2 flex flex-wrap items-end gap-2 text-sm" onSubmit={(e) => { e.preventDefault(); if (!n.title.trim()) return; setNotes([{ id: crypto.randomUUID(), kind: n.kind, title: n.title.trim().slice(0, 160), url: /^https?:\/\//.test(n.url) || n.url.startsWith("/") ? n.url.slice(0, 500) : undefined, text: n.text.slice(0, 3000), at: new Date().toISOString() }, ...notes]); setN({ ...n, title: "", url: "", text: "" }); }}>
          <label>Type<br /><select className={sel} value={n.kind} onChange={(e) => setN({ ...n, kind: e.target.value as NoteItem["kind"] })}>{Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="flex-1">Titre<br /><input required className={`${sel} w-full`} value={n.title} onChange={(e) => setN({ ...n, title: e.target.value })} /></label>
          <label>Lien (facultatif)<br /><input className={sel} value={n.url} onChange={(e) => setN({ ...n, url: e.target.value })} placeholder="https://… ou /page" /></label>
          <label className="w-full">Texte<br /><textarea rows={2} className={`${sel} w-full`} value={n.text} onChange={(e) => setN({ ...n, text: e.target.value })} /></label>
          <button className="rounded-full bg-agri px-4 py-2 font-semibold text-white">Ajouter au carnet</button>
        </form>
        <ul className="mt-3 divide-y divide-beige text-sm">{notes.map((x) => (
          <li key={x.id} className="flex items-start gap-2 py-2"><span className="w-20 text-xs text-ardoise/70">{KIND_LABEL[x.kind]}</span>
            <div className="flex-1"><strong>{x.url ? (x.url.startsWith("/") ? <Link className="underline" href={x.url}>{x.title}</Link> : <a className="underline" href={x.url} target="_blank" rel="noopener noreferrer">{x.title}</a>) : x.title}</strong>{x.text && <p className="whitespace-pre-line">{x.text}</p>}</div>
            <button type="button" aria-label={`Supprimer ${x.title}`} onClick={() => setNotes(notes.filter((y) => y.id !== x.id))} className="p-1 text-ardoise/60 hover:text-red-700"><Trash2 size={14} /></button></li>
        ))}</ul>
      </section>
    </div>
  );
}
