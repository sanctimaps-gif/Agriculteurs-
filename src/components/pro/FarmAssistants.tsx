"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { STATIC_DEMO, withBase } from "@/lib/runtime";
import { FARM_ASSISTANTS } from "@/lib/pro/assistants";
import { CATEGORY_LABELS, type Category } from "@/lib/pro/model";
import { buildFarmContext } from "@/lib/pro/context";
import { searchFarm, COLLECTION_PAGE } from "@/lib/pro/search";
import { useWorkspace } from "@/lib/pro/use-workspace";
import { Markdown } from "@/components/ui/Markdown";
import { ModuleHeader } from "./ModuleHeader";

interface Msg { role: "user" | "assistant"; content: string }

/** Assistants de l'exploitation : permissions explicites par catégorie, extrait visible avant envoi. */
export function FarmAssistants() {
  const { ws, apply } = useWorkspace();
  const [id, setId] = useState(FARM_ASSISTANTS[0].id);
  const a = FARM_ASSISTANTS.find((x) => x.id === id)!;
  const allowed = (ws.settings.aiPermissions[id] ?? []).filter((c) => a.categories.includes(c as Category)) as Category[];
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [showCtx, setShowCtx] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(STATIC_DEMO ? false : null);
  useEffect(() => {
    if (STATIC_DEMO) return;
    fetch(withBase("/api/pro/assistant")).then((r) => r.json()).then((j) => setAvailable(!!j.configured)).catch(() => setAvailable(false));
  }, []);
  const ctx = buildFarmContext(ws, allowed);
  const local = q.trim().length > 1 ? searchFarm(ws, q, { categories: allowed, limit: 10 }) : [];
  const toggle = (c: Category) => apply((w) => {
    const cur = w.settings.aiPermissions[id] ?? [];
    return { ...w, settings: { ...w.settings, aiPermissions: { ...w.settings.aiPermissions, [id]: cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c] } } };
  });
  const send = async () => {
    const question = q.trim();
    if (!question) return;
    const next = [...msgs, { role: "user" as const, content: question }];
    setMsgs(next); setBusy(true); setErr(null);
    try {
      const r = await fetch(withBase("/api/pro/assistant"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assistantId: id, allowed, context: ctx.text, messages: next.slice(-20) }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? `Erreur ${r.status}`);
      setMsgs([...next, { role: "assistant", content: j.answer }]);
      setQ("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : String(e));
      setMsgs(msgs);
    } finally { setBusy(false); }
  };
  return (
    <>
      <ModuleHeader title="Assistants IA de l’exploitation" intro="Neuf assistants spécialisés qui ne lisent que les données que vous autorisez. Ils proposent ; vous décidez et saisissez."
        help={<><p>Par défaut, aucun assistant n’a accès à vos données. Cochez les catégories autorisées : l’extrait exact envoyé est consultable avant chaque question. Rien n’est conservé côté serveur, et vos données ne servent pas à entraîner de modèle.</p><p>Sans connexion ou sans IA configurée, la recherche locale dans vos données reste disponible.</p></>} />
      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <ul className="space-y-1" aria-label="Assistants">
          {FARM_ASSISTANTS.map((x) => (
            <li key={x.id}><button onClick={() => { setId(x.id); setMsgs([]); setErr(null); }} aria-pressed={x.id === id} className={`w-full rounded-xl px-3 py-2 text-left text-sm ${x.id === id ? "bg-foret text-white" : "hover:bg-vert-clair"}`}><strong>{x.name}</strong><br /><span className="text-xs opacity-80">{x.tagline}</span></button></li>
          ))}
        </ul>
        <div className="space-y-4">
          <section className="rounded-2xl border border-beige bg-white p-4 text-sm" aria-label="Autorisations">
            <h2 className="font-semibold">{a.name} peut lire :</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              {a.categories.map((c) => <label key={c} className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${allowed.includes(c) ? "border-agri bg-vert-clair" : "border-beige"}`}><input type="checkbox" checked={allowed.includes(c)} onChange={() => toggle(c)} /> {CATEGORY_LABELS[c]}</label>)}
            </div>
            <p className="mt-2 text-xs text-ardoise/70">Extrait : {ctx.rows} ligne(s), {ctx.text.length.toLocaleString("fr-FR")} caractères{ctx.truncated ? " (tronqué)" : ""}. <button className="underline" onClick={() => setShowCtx(!showCtx)}>{showCtx ? "Masquer" : "Voir exactement ce qui sera envoyé"}</button></p>
            {showCtx && <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-lg bg-creme p-2 text-xs">{ctx.text || "(rien : aucune catégorie autorisée)"}</pre>}
          </section>
          <section className="rounded-2xl border border-beige bg-white p-4" aria-label={`Conversation avec ${a.name}`}>
            {available === false && <p className="mb-3 rounded-xl bg-beige p-3 text-sm">Réponses rédigées indisponibles ici (IA non configurée ou démonstration statique). La recherche locale ci-dessous fonctionne, même hors connexion.</p>}
            <ol className="space-y-3">
              {msgs.map((m, i) => <li key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-vert-clair p-3 text-sm" : "max-w-[95%] rounded-2xl border border-beige p-3 text-sm"}>{m.role === "assistant" ? <Markdown text={m.content} /> : m.content}</li>)}
            </ol>
            {msgs.length === 0 && <div className="flex flex-wrap gap-2">{a.suggestions.map((s) => <button key={s} onClick={() => setQ(s)} className="rounded-full border border-beige px-3 py-1 text-sm hover:bg-vert-clair">{s}</button>)}</div>}
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (available) send(); }}>
              <label htmlFor="farm-q" className="sr-only">Votre question</label>
              <input id="farm-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Votre question…" className="flex-1 rounded-xl border border-beige px-3 py-3" />
              <button disabled={busy || !q.trim() || !available} className="rounded-xl bg-foret px-4 py-3 text-white disabled:opacity-50">{busy ? "…" : "Envoyer"}</button>
            </form>
            {err && <p className="mt-2 text-sm text-red-800" role="alert">{err}</p>}
            {local.length > 0 && (
              <div className="mt-4 border-t border-beige pt-3 text-sm">
                <h3 className="font-semibold">Dans vos données (recherche locale, catégories autorisées)</h3>
                <ul className="mt-1 space-y-1">{local.map((h) => <li key={h.record.id}><Link href={COLLECTION_PAGE[h.collection]} className="text-agri underline">{h.label}</Link> <span className="text-xs text-ardoise/60">{h.text.slice(0, 140)}</span></li>)}</ul>
              </div>
            )}
            {q.trim().length > 1 && !allowed.length && <p className="mt-3 text-xs text-ardoise/70">Aucune catégorie autorisée : la recherche locale ne porte sur rien.</p>}
          </section>
        </div>
      </div>
    </>
  );
}
