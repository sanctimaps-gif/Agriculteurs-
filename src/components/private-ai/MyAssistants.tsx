"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, Download, FileText, Plus, Send, Trash2, Upload, WifiOff, Sparkles } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import { STATIC_DEMO, withBase } from "@/lib/runtime";
import type { PrivateAssistant, PrivateDocument, PrivatePassage } from "@/lib/private-ai/types";
import { buildIndex, extractiveAnswer, passageLabel, retrieve, toPassages } from "@/lib/private-ai/retrieve";
import { deleteAssistant, deleteDocument, exportPack, importPack, listAssistants, listDocuments, saveAssistant, saveDocument, storageEstimate, uid } from "@/lib/private-ai/db";
import { ACCEPTED, extractText } from "@/lib/private-ai/extract";

type Mode = "generatif" | "hors_ligne";
interface Citation { docName: string; page: number | null; cited: string }
interface Msg { role: "user" | "assistant"; content: string; citations?: Citation[]; mode?: Mode; sent?: number }

const fmtSize = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1e3))} ko`);
const input = "w-full rounded-lg border border-ardoise/20 bg-white px-3 py-2 text-sm";

export function MyAssistants() {
  const [assistants, setAssistants] = useState<PrivateAssistant[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [docs, setDocs] = useState<PrivateDocument[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aiReady, setAiReady] = useState<boolean | null>(STATIC_DEMO ? false : null);
  const [mode, setMode] = useState<Mode>("hors_ligne");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [question, setQuestion] = useState("");
  const [storage, setStorage] = useState<{ usage: number; quota: number } | null>(null);
  const [supported, setSupported] = useState(true);
  const fileRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);

  const current = assistants.find((a) => a.id === currentId) ?? null;

  const refresh = useCallback(async (selectId?: string) => {
    const list = await listAssistants();
    setAssistants(list);
    const id = selectId ?? currentId ?? list[0]?.id ?? null;
    setCurrentId(id);
    setDocs(id ? await listDocuments(id) : []);
    setStorage(await storageEstimate());
  }, [currentId]);

  useEffect(() => {
    if (typeof indexedDB === "undefined") {
      setSupported(false);
      return;
    }
    refresh().catch((e) => setError(String(e)));
    if (!STATIC_DEMO) {
      fetch(withBase("/api/mes-sources"))
        .then((r) => r.json())
        .then((j) => {
          setAiReady(Boolean(j.configured));
          if (j.configured) setMode("generatif");
        })
        .catch(() => setAiReady(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const passages = useMemo(() => toPassages(docs), [docs]);
  const index = useMemo(() => buildIndex(passages), [passages]);

  async function select(id: string) {
    setCurrentId(id);
    setMsgs([]);
    setDocs(await listDocuments(id));
  }

  async function create() {
    const now = new Date().toISOString();
    const a: PrivateAssistant = { id: uid(), name: `Mon assistant ${assistants.length + 1}`, description: "", instructions: "", createdAt: now, updatedAt: now };
    await saveAssistant(a);
    setMsgs([]);
    await refresh(a.id);
  }

  async function update(patch: Partial<PrivateAssistant>) {
    if (!current) return;
    const a = { ...current, ...patch, updatedAt: new Date().toISOString() };
    setAssistants((l) => l.map((x) => (x.id === a.id ? a : x)));
    await saveAssistant(a);
  }

  async function addFiles(files: FileList | File[]) {
    if (!current) return;
    setError(null);
    const errs: string[] = [];
    for (const f of Array.from(files)) {
      setBusy(`Lecture de « ${f.name} »…`);
      try {
        const { pages, mediaType } = await extractText(f);
        await saveDocument({ id: uid(), assistantId: current.id, name: f.name, mediaType, size: f.size, addedAt: new Date().toISOString(), pages });
      } catch (e) {
        errs.push(e instanceof Error ? e.message : String(e));
      }
    }
    setBusy(null);
    if (errs.length) setError(errs.join(" "));
    await refresh(current.id);
  }

  async function removeDoc(id: string) {
    await deleteDocument(id);
    if (current) await refresh(current.id);
  }

  async function removeAssistant() {
    if (!current || !confirm(`Supprimer « ${current.name} » et tous ses documents de cet appareil ?`)) return;
    await deleteAssistant(current.id);
    setCurrentId(null);
    setMsgs([]);
    const list = await listAssistants();
    setAssistants(list);
    const next = list[0]?.id ?? null;
    setCurrentId(next);
    setDocs(next ? await listDocuments(next) : []);
  }

  async function doExport() {
    if (!current) return;
    const pack = await exportPack(current);
    const blob = new Blob([JSON.stringify(pack)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `assistant-${current.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function doImport(f: File) {
    setError(null);
    try {
      const a = await importPack(JSON.parse(await f.text()));
      setMsgs([]);
      await refresh(a.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  async function ask(e?: React.FormEvent) {
    e?.preventDefault();
    const q = question.trim();
    if (!q || !current || busy) return;
    setQuestion("");
    // La recherche tient compte de la question précédente pour les relances (« et pour le maïs ? »).
    const prevUser = [...msgs].reverse().find((m) => m.role === "user")?.content ?? "";
    let hits = retrieve(index, q, 8);
    if (hits.length < 3 && prevUser) hits = retrieve(index, `${q} ${prevUser}`, 8);
    const history: Msg[] = [...msgs, { role: "user", content: q }];

    if (mode === "hors_ligne" || !aiReady) {
      setMsgs([...history, {
        role: "assistant", mode: "hors_ligne", content: extractiveAnswer(q, hits),
        citations: hits.slice(0, 5).map((h) => ({ docName: h.passage.docName, page: h.passage.page, cited: h.passage.text.slice(0, 300) })),
      }]);
      return;
    }

    const sent: PrivatePassage[] = hits.map((h) => h.passage);
    setMsgs([...history, { role: "assistant", content: "", citations: [], mode: "generatif", sent: sent.length }]);
    setBusy("L'assistant lit vos documents…");
    try {
      const res = await fetch(withBase("/api/mes-sources"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assistant: { name: current.name, instructions: current.instructions },
          messages: history.slice(-10).map((m) => ({ role: m.role, content: m.content || "…" })),
          passages: sent.map((p) => ({ id: p.id, docName: p.docName, page: p.page, text: p.text.slice(0, 2000) })),
        }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error ?? `Erreur ${res.status}`);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const p of parts) {
          if (!p.startsWith("data: ")) continue;
          const ev = JSON.parse(p.slice(6));
          setMsgs((m) => {
            const copy = [...m];
            const last = { ...copy[copy.length - 1] };
            if (ev.type === "text") last.content += ev.text;
            if (ev.type === "citation") {
              const c = ev.citation as Citation;
              if (!last.citations?.some((x) => x.cited === c.cited)) last.citations = [...(last.citations ?? []), c];
            }
            if (ev.type === "error") last.content += `\n\n_${ev.message}_`;
            copy[copy.length - 1] = last;
            return copy;
          });
        }
      }
    } catch (err) {
      setMsgs((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { ...copy[copy.length - 1], content: `_${err instanceof Error ? err.message : String(err)}_\n\n${extractiveAnswer(q, hits)}`, mode: "hors_ligne" };
        return copy;
      });
    } finally {
      setBusy(null);
    }
  }

  if (!supported) return <p className="rounded-xl bg-beige p-4">Votre navigateur ne permet pas le stockage local (IndexedDB) : « Mes assistants » ne peut pas fonctionner.</p>;

  const totalPages = docs.reduce((n, d) => n + d.pages.length, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* Liste des assistants */}
      <aside className="space-y-3">
        <button type="button" onClick={create} className="flex w-full items-center justify-center gap-2 rounded-full bg-foret px-4 py-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" aria-hidden /> Créer un assistant
        </button>
        <ul className="space-y-1" aria-label="Mes assistants">
          {assistants.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => select(a.id)} aria-current={a.id === currentId}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm ${a.id === currentId ? "bg-vert-clair font-semibold" : "hover:bg-creme"}`}>
                <Bot className="h-4 w-4 shrink-0 text-agri" aria-hidden /> <span className="truncate">{a.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => importRef.current?.click()} className="w-full rounded-full border border-ardoise/20 px-4 py-2 text-sm">Importer un assistant (.json)</button>
        <input ref={importRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && doImport(e.target.files[0])} />
        {storage && <p className="text-xs text-ardoise/70">Stockage utilisé sur cet appareil : {fmtSize(storage.usage)}{storage.quota ? ` sur ${fmtSize(storage.quota)} disponibles` : ""}.</p>}
      </aside>

      {!current ? (
        <div className="rounded-2xl border border-dashed border-ardoise/30 p-8 text-center">
          <Bot className="mx-auto h-10 w-10 text-agri" aria-hidden />
          <p className="mt-3 font-semibold">Créez votre premier assistant</p>
          <p className="mt-1 text-sm text-ardoise/80">Donnez-lui un nom, ajoutez vos documents (PDF, Word, texte) : il répondra uniquement à partir d&apos;eux.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Réglages */}
          <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-reglages">
            <h2 id="h-reglages" className="text-xl">1. L&apos;assistant</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <label className="text-sm">Nom<input className={input} value={current.name} maxLength={80} onChange={(e) => update({ name: e.target.value })} /></label>
              <label className="text-sm">Description (facultatif)<input className={input} value={current.description} maxLength={300} onChange={(e) => update({ description: e.target.value })} placeholder="ex. Cahier des charges de l'AOP, notes de cours…" /></label>
            </div>
            <label className="mt-3 block text-sm">Consignes (facultatif)
              <textarea className={`${input} min-h-20`} value={current.instructions} maxLength={4000} onChange={(e) => update({ instructions: e.target.value })}
                placeholder="ex. Réponds simplement, pour des élèves de seconde. Termine par un résumé en 3 points." />
            </label>
            <p className="mt-1 text-xs text-ardoise/70">Les consignes règlent le ton et la forme ; elles ne peuvent pas autoriser l&apos;assistant à sortir de vos documents.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={doExport} className="flex items-center gap-1 rounded-full border border-ardoise/20 px-3 py-1.5 text-sm"><Download className="h-4 w-4" aria-hidden /> Exporter (assistant + documents)</button>
              <button type="button" onClick={removeAssistant} className="flex items-center gap-1 rounded-full border border-red-300 px-3 py-1.5 text-sm text-red-800"><Trash2 className="h-4 w-4" aria-hidden /> Supprimer</button>
            </div>
          </section>

          {/* Documents */}
          <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-docs">
            <h2 id="h-docs" className="text-xl">2. Ses sources : vos documents</h2>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); }}
              className="mt-3 rounded-xl border-2 border-dashed border-agri/40 bg-creme p-5 text-center"
            >
              <Upload className="mx-auto h-6 w-6 text-agri" aria-hidden />
              <p className="mt-2 text-sm">Glissez vos fichiers ici ou</p>
              <button type="button" onClick={() => fileRef.current?.click()} className="mt-2 rounded-full bg-agri px-4 py-2 text-sm font-semibold text-white" disabled={!!busy}>Choisir des fichiers</button>
              <input ref={fileRef} type="file" multiple accept={ACCEPTED} className="hidden" aria-label="Ajouter des documents" onChange={(e) => { if (e.target.files?.length) addFiles(e.target.files); e.target.value = ""; }} />
              <p className="mt-2 text-xs text-ardoise/70">PDF (avec texte), Word .docx, .txt, .md, .csv, .html — 30 Mo maximum par fichier. Le texte est lu dans votre navigateur.</p>
            </div>
            {busy && <p className="mt-3 text-sm" role="status">{busy}</p>}
            {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-900" role="alert">{error}</p>}
            {docs.length > 0 && (
              <>
                <p className="mt-3 text-sm text-ardoise/80">{docs.length} document(s) · {totalPages} page(s) · {passages.length} passages indexés</p>
                <ul className="mt-2 divide-y divide-ardoise/10">
                  {docs.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                      <span className="flex min-w-0 items-center gap-2"><FileText className="h-4 w-4 shrink-0 text-terre" aria-hidden /><span className="truncate">{d.name}</span>
                        <span className="shrink-0 text-xs text-ardoise/60">{d.pages.length > 1 ? `${d.pages.length} p. · ` : ""}{fmtSize(d.size)}</span></span>
                      <button type="button" onClick={() => removeDoc(d.id)} aria-label={`Retirer ${d.name}`}><Trash2 className="h-4 w-4 text-ardoise/60" /></button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {/* Conversation */}
          <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-chat">
            <h2 id="h-chat" className="text-xl">3. Poser une question à « {current.name} »</h2>
            <fieldset className="mt-3 flex flex-wrap gap-2 text-sm">
              <legend className="sr-only">Mode de réponse</legend>
              <label className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 ${mode === "hors_ligne" ? "border-foret bg-vert-clair" : "border-ardoise/20"}`}>
                <input type="radio" name="mode" className="sr-only" checked={mode === "hors_ligne"} onChange={() => setMode("hors_ligne")} />
                <WifiOff className="h-4 w-4" aria-hidden /> Hors ligne : extraits exacts
              </label>
              <label className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${aiReady ? "cursor-pointer" : "cursor-not-allowed opacity-50"} ${mode === "generatif" ? "border-foret bg-vert-clair" : "border-ardoise/20"}`}>
                <input type="radio" name="mode" className="sr-only" disabled={!aiReady} checked={mode === "generatif"} onChange={() => setMode("generatif")} />
                <Sparkles className="h-4 w-4" aria-hidden /> IA rédigée à partir de vos documents
              </label>
            </fieldset>
            <p className="mt-2 text-xs text-ardoise/75">
              {mode === "hors_ligne"
                ? "Aucune connexion : la recherche se fait sur votre appareil et la réponse est composée de phrases tirées mot pour mot de vos documents."
                : "Seuls les passages pertinents (8 au plus) et votre question sont envoyés au serveur pour la rédaction ; vos fichiers complets restent sur l'appareil. Aucune recherche web, rien n'est conservé."}
              {aiReady === false && (STATIC_DEMO ? " L'IA rédigée n'est pas disponible dans la démonstration statique." : " L'IA rédigée n'est pas configurée sur ce serveur.")}
            </p>

            <div className="mt-4 space-y-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-foret px-4 py-2 text-white" : "rounded-2xl bg-creme p-4"}>
                  {m.role === "user" ? m.content : (
                    <>
                      {m.content ? <Markdown text={m.content} /> : <p className="text-sm text-ardoise/70">…</p>}
                      {!!m.citations?.length && (
                        <details className="mt-3 text-sm" open={m.mode === "generatif"}>
                          <summary className="cursor-pointer font-semibold">Passages utilisés ({m.citations.length})</summary>
                          <ul className="mt-2 space-y-2">
                            {m.citations.map((c, j) => (
                              <li key={j} className="rounded-lg border border-beige bg-white p-2">
                                <p className="text-xs font-semibold text-terre">{passageLabel({ docName: c.docName, page: c.page } as PrivatePassage)}</p>
                                <p className="mt-1 text-xs text-ardoise/85">« {c.cited.trim()}{c.cited.length >= 300 ? "…" : ""} »</p>
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                      {m.mode === "generatif" && m.sent !== undefined && <p className="mt-2 text-xs text-ardoise/60">{m.sent} passage(s) transmis à l&apos;IA.</p>}
                    </>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={ask} className="mt-4 flex gap-2">
              <label className="sr-only" htmlFor="q-mes-sources">Votre question</label>
              <input id="q-mes-sources" className={input} value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={2000}
                placeholder={docs.length ? "Votre question sur ces documents…" : "Ajoutez d'abord au moins un document"} disabled={!docs.length} />
              <button type="submit" disabled={!docs.length || !question.trim() || !!busy} className="flex items-center gap-1 rounded-full bg-foret px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                <Send className="h-4 w-4" aria-hidden /> Envoyer
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
