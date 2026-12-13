"use client";

import { STATIC_DEMO, withBase } from "@/lib/runtime";
import { useEffect, useRef, useState } from "react";
import { Bot, Download, ExternalLink, FileText, History, Loader2, Paperclip, Pencil, Send, Sparkles, Trash2, X } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import type { SearchMode } from "@/lib/ai/assistant-config";
import { RESPONSE_MODES, type ResponseMode } from "@/lib/ai/response-modes";

export interface AssistantMeta {
  sectionId: string;
  sectionTitle: string;
  personaName: string;
  personaId: string;
  personaTagline: string;
  suggestions: string[];
  limits: string;
}

interface Citation {
  kind: "web" | "agriterre" | "donnees" | "document";
  title: string;
  url: string;
  publisher?: string;
  date?: string;
  cited?: string;
}

interface Msg {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  status?: string;
  error?: boolean;
  attachmentName?: string;
}

interface Conversation {
  id: string;
  title: string;
  updatedAt: number;
  messages: Msg[];
}

const STORE = (sectionId: string) => `agriterre:ai:${sectionId}`;
const MODES: { id: SearchMode; label: string }[] = [
  { id: "officielles", label: "Sources officielles uniquement" },
  { id: "scientifiques", label: "Sources scientifiques prioritaires" },
  { id: "elargie", label: "Recherche documentaire élargie" },
];

function loadConvs(sectionId: string): Conversation[] {
  try {
    return JSON.parse(localStorage.getItem(STORE(sectionId)) ?? "[]");
  } catch {
    return [];
  }
}

function dedupe(c: Citation[]): Citation[] {
  const seen = new Set<string>();
  return c.filter((x) => {
    const k = x.url + x.title;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Export Markdown d'une conversation (questions, réponses, références). */
export function conversationToMarkdown(c: { title: string; updatedAt: number; messages: { role: string; content: string; citations?: { title: string; url: string }[] }[] }) {
  const lines = [`# ${c.title}`, "", `Conversation AgriTerre — ${new Date(c.updatedAt).toLocaleString("fr-FR")}`, ""];
  for (const m of c.messages) {
    lines.push(m.role === "user" ? "## Question" : "## Réponse", "", m.content, "");
    if (m.citations?.length) lines.push("Références :", ...m.citations.map((x) => `- ${x.title} — ${x.url}`), "");
  }
  return lines.join("\n");
}

export function SectionAssistant({ meta, variant = "floating", orchestrator = false }: { meta: AssistantMeta; variant?: "floating" | "inline"; orchestrator?: boolean }) {
  const [open, setOpen] = useState(variant === "inline");
  const [convs, setConvs] = useState<Conversation[]>(() => (typeof window === "undefined" ? [] : loadConvs(meta.sectionId)));
  const [current, setCurrent] = useState<Conversation | null>(null);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<SearchMode>("scientifiques");
  const [web, setWeb] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [responseMode, setResponseMode] = useState<ResponseMode>("detaillee");
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [attachment, setAttachment] = useState<{ name: string; mediaType: string; data: string } | null>(null);
  const [attachError, setAttachError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [current]);

  const persist = (conv: Conversation) => {
    setConvs((prev) => {
      const next = [conv, ...prev.filter((c) => c.id !== conv.id)].slice(0, 30);
      try {
        localStorage.setItem(STORE(meta.sectionId), JSON.stringify(next));
      } catch {
        /* stockage plein : on ignore */
      }
      return next;
    });
  };

  async function onFile(f: File | undefined) {
    setAttachError(null);
    if (!f) return;
    const okType = ["application/pdf", "text/plain", "text/markdown", "text/csv"].includes(f.type) || /\.(md|txt|csv)$/i.test(f.name);
    if (!okType) return setAttachError("Formats acceptés : PDF, TXT, MD, CSV.");
    if (f.size > 8 * 1024 * 1024) return setAttachError("Fichier trop volumineux (8 Mo maximum).");
    const buf = new Uint8Array(await f.arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    const mediaType = f.type === "application/pdf" ? "application/pdf" : f.type === "text/csv" ? "text/csv" : f.type === "text/markdown" ? "text/markdown" : "text/plain";
    setAttachment({ name: f.name, mediaType, data: btoa(bin) });
  }

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const base: Conversation = current ?? { id: crypto.randomUUID(), title: q.slice(0, 80), updatedAt: Date.now(), messages: [] };
    const userMsg: Msg = { role: "user", content: q, attachmentName: attachment?.name };
    let conv: Conversation = { ...base, updatedAt: Date.now(), messages: [...base.messages, userMsg, { role: "assistant", content: "", citations: [], status: "Recherche en cours…" }] };
    setCurrent(conv);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const sentAttachment = attachment;
    setAttachment(null);

    const update = (fn: (m: Msg) => Msg) => {
      conv = { ...conv, messages: [...conv.messages.slice(0, -1), fn(conv.messages[conv.messages.length - 1])] };
      setCurrent(conv);
    };

    if (STATIC_DEMO) {
      try {
        const [{ searchPassages }, { getAssistantConfig }] = await Promise.all([import("@/lib/search/corpus"), import("@/lib/ai/assistant-config")]);
        const routes = orchestrator ? (await import("@/lib/ai/orchestrator")).routeQuestion(q) : [];
        const sections = orchestrator ? undefined : getAssistantConfig(meta.sectionId).searchSections;
        const passages = searchPassages(q, { sections, limit: 5 });
        const routing = routes.length ? `**Domaines identifiés :** ${routes.map((r) => `[${r.personaName} — ${r.sectionTitle}](${withBase(r.path)})`).join(" · ")}\n\n` : "";
        // Documents fournis à l'assistant par les responsables d'AgriTerre (recherche dans le navigateur).
        let docPart = "";
        const docCitations: Citation[] = [];
        const { getCollection } = await import("@/lib/knowledge");
        const col = getCollection(meta.personaId);
        if (col && col.passages > 0) {
          const [{ loadPassagesClient }, { buildIndex, retrieve, extractiveAnswer, passageLabel }] = await Promise.all([import("@/lib/knowledge/client"), import("@/lib/knowledge/retrieve")]);
          const hits = retrieve(buildIndex(await loadPassagesClient(col.id)), q, 8);
          docPart = extractiveAnswer(q, hits) + "\n\n";
          hits.slice(0, 5).forEach((h) => docCitations.push({ kind: "document", title: passageLabel(h.passage), url: withBase(`/assistants/documents#${col.id}`) }));
          if (col.mode === "documents_uniquement") {
            update((m) => ({ ...m, content: "**Version de démonstration statique : réponse composée d'extraits des documents de l'assistant.**\n\n" + docPart, citations: docCitations, status: undefined }));
            return;
          }
        }
        const text =
          routing +
          docPart +
          "**Version de démonstration statique : l'IA n'est pas disponible ici** (aucun serveur). " +
          "Voici les passages de la bibliothèque AgriTerre les plus pertinents pour votre question, sans reformulation par une IA :\n\n" +
          (passages.length
            ? passages.map((p, i) => `**[${i + 1}] ${p.title}**\n\n${p.text.slice(0, 500)}${p.text.length > 500 ? "…" : ""}`).join("\n\n")
            : "_Aucun passage trouvé._");
        update((m) => ({
          ...m,
          content: text,
          citations: [...docCitations, ...passages.map((p) => ({ kind: "agriterre" as const, title: p.title, url: withBase(p.url), publisher: "AgriTerre" }))],
          status: undefined,
        }));
      } finally {
        setBusy(false);
        persist(conv);
      }
      return;
    }

    try {
      const res = await fetch(withBase("/api/assistant"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          sectionId: meta.sectionId,
          mode,
          webSearch: web,
          attachment: sentAttachment,
          ...(orchestrator ? { responseMode } : {}),
          messages: conv.messages
            .slice(0, -1)
            .filter((m) => m.content && !m.error)
            .slice(-20)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: `Erreur ${res.status}` }));
        update((m) => ({ ...m, content: err.error ?? "Erreur", error: true, status: undefined }));
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const p of parts) {
          if (!p.startsWith("data: ")) continue;
          const ev = JSON.parse(p.slice(6));
          if (ev.type === "text") update((m) => ({ ...m, content: m.content + ev.text }));
          else if (ev.type === "status") update((m) => ({ ...m, status: ev.message }));
          else if (ev.type === "citation") update((m) => ({ ...m, citations: dedupe([...(m.citations ?? []), ev.citation]) }));
          else if (ev.type === "error") update((m) => ({ ...m, content: m.content + `\n\n${ev.message}`, error: true }));
          else if (ev.type === "done") update((m) => ({ ...m, status: undefined }));
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") update((m) => ({ ...m, content: m.content + "\n\nConnexion interrompue.", error: true }));
    } finally {
      update((m) => ({ ...m, status: undefined }));
      setBusy(false);
      persist(conv);
    }
  }

  const panel = (
    <section aria-label={`Assistant IA de la rubrique ${meta.sectionTitle}`} className="flex h-full flex-col bg-white">
      <div className="flex items-start gap-3 border-b border-beige bg-vert-clair px-4 py-3">
        <Bot className="mt-1 h-6 w-6 shrink-0 text-foret" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg font-semibold text-foret">{meta.personaName} · {meta.sectionTitle}</p>
          <p className="text-xs text-ardoise/80">{meta.personaTagline} — IA de cette rubrique, réponses sourcées.</p>
        </div>
        <button type="button" onClick={() => setShowHistory(!showHistory)} className="rounded p-1 hover:bg-white" aria-label="Historique des conversations" aria-pressed={showHistory}>
          <History className="h-5 w-5" />
        </button>
        {variant === "floating" && (
          <button type="button" onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white" aria-label="Fermer l'assistant">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {showHistory ? (
        <div className="flex-1 overflow-y-auto p-4">
          <button type="button" className="mb-3 rounded-md bg-foret px-3 py-1.5 text-sm text-white" onClick={() => { setCurrent(null); setShowHistory(false); }}>
            Nouvelle conversation
          </button>
          {convs.length === 0 && <p className="text-sm text-ardoise/70">Aucune conversation enregistrée (stockées uniquement sur cet appareil).</p>}
          {convs.length > 0 && <button type="button" className="mb-2 ml-2 text-xs text-red-800 underline" onClick={() => { if (confirm("Supprimer toutes les conversations de cet assistant ?")) { setConvs([]); localStorage.removeItem(STORE(meta.sectionId)); setCurrent(null); } }}>Tout supprimer</button>}
          <ul className="space-y-1">
            {convs.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                {renaming?.id === c.id ? (
                  <form className="flex flex-1 gap-1" onSubmit={(e) => { e.preventDefault(); const t = renaming.title.trim().slice(0, 80) || c.title; const next = convs.map((x) => (x.id === c.id ? { ...x, title: t } : x)); setConvs(next); localStorage.setItem(STORE(meta.sectionId), JSON.stringify(next)); if (current?.id === c.id) setCurrent({ ...current, title: t }); setRenaming(null); }}>
                    <input aria-label="Nouveau titre" autoFocus className="flex-1 rounded border border-beige px-2 py-1 text-sm" value={renaming.title} onChange={(e) => setRenaming({ id: c.id, title: e.target.value })} />
                    <button className="rounded bg-agri px-2 text-xs text-white">OK</button>
                  </form>
                ) : (
                  <button type="button" className="flex-1 truncate rounded px-2 py-1 text-left text-sm hover:bg-vert-clair" onClick={() => { setCurrent(c); setShowHistory(false); }}>
                    {c.title}
                    <span className="ml-2 text-xs text-ardoise/60">{new Date(c.updatedAt).toLocaleDateString("fr-FR")}</span>
                  </button>
                )}
                <button type="button" aria-label={`Renommer la conversation ${c.title}`} className="rounded p-1 hover:bg-vert-clair" onClick={() => setRenaming({ id: c.id, title: c.title })}><Pencil className="h-4 w-4" /></button>
                <button type="button" aria-label={`Exporter la conversation ${c.title}`} className="rounded p-1 hover:bg-vert-clair" onClick={() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([conversationToMarkdown(c)], { type: "text/markdown;charset=utf-8" })); a.download = `agriterre-conversation-${c.id.slice(0, 8)}.md`; a.click(); URL.revokeObjectURL(a.href); }}><Download className="h-4 w-4" /></button>
                <button
                  type="button"
                  aria-label={`Supprimer la conversation ${c.title}`}
                  className="rounded p-1 hover:bg-red-50"
                  onClick={() => {
                    const next = convs.filter((x) => x.id !== c.id);
                    setConvs(next);
                    localStorage.setItem(STORE(meta.sectionId), JSON.stringify(next));
                    if (current?.id === c.id) setCurrent(null);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
          {!current?.messages.length && (
            <div>
              <p className="text-sm text-ardoise">Posez une question : l&apos;IA cherche d&apos;abord dans la bibliothèque AgriTerre de cette rubrique, puis dans ses sources autorisées, et cite ses références.</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-terre">Suggestions</p>
              <ul className="mt-1 space-y-1">
                {meta.suggestions.map((s) => (
                  <li key={s}>
                    <button type="button" onClick={() => ask(s)} className="flex w-full items-start gap-2 rounded-lg border border-beige px-3 py-2 text-left text-sm hover:border-agri hover:bg-vert-clair">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-agri" aria-hidden /> {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {current?.messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "ml-8 rounded-2xl rounded-br-sm bg-foret px-4 py-2 text-sm text-white" : "mr-2"}>
              {m.role === "user" ? (
                <>
                  {m.attachmentName && <p className="mb-1 flex items-center gap-1 text-xs opacity-80"><FileText className="h-3 w-3" /> {m.attachmentName}</p>}
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </>
              ) : (
                <div className={`rounded-2xl rounded-bl-sm border px-4 py-3 text-sm ${m.error ? "border-red-200 bg-red-50" : "border-beige bg-creme"}`}>
                  {m.status && (
                    <p className="mb-2 flex items-center gap-2 text-xs text-terre">
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden /> {m.status}
                    </p>
                  )}
                  {m.content && <Markdown text={m.content} />}
                  {!!m.citations?.length && (
                    <details className="mt-3 border-t border-beige pt-2" open>
                      <summary className="cursor-pointer text-xs font-semibold text-foret">Documents et sources consultés ({m.citations.length})</summary>
                      <ul className="mt-1 space-y-1">
                        {m.citations.map((c, j) => (
                          <li key={j} className="text-xs">
                            <span className="mr-1 rounded bg-vert-clair px-1 text-[10px] uppercase text-foret">{c.kind === "web" ? "web" : c.kind === "donnees" ? "données" : c.kind === "document" ? "document" : "AgriTerre"}</span>
                            <a href={c.url.startsWith("/") && !c.url.startsWith(withBase("/")) ? withBase(c.url) : c.url} target={c.url.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-agri underline">
                              {c.title}
                            </a>
                            {c.date && <span className="text-ardoise/60"> · {c.date}</span>}
                            {c.url.startsWith("http") && <ExternalLink className="ml-1 inline h-3 w-3" aria-hidden />}
                            {c.cited && <span className="block italic text-ardoise/70">« {c.cited.slice(0, 160)}{c.cited.length > 160 ? "…" : ""} »</span>}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <form
        className="border-t border-beige p-3"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <label className="sr-only" htmlFor={`mode-${meta.sectionId}`}>Mode de recherche</label>
          <select id={`mode-${meta.sectionId}`} value={mode} onChange={(e) => setMode(e.target.value as SearchMode)} className="rounded border border-beige bg-white px-2 py-1">
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
          {orchestrator && (
            <>
              <label className="sr-only" htmlFor={`rmode-${meta.sectionId}`}>Mode de réponse</label>
              <select id={`rmode-${meta.sectionId}`} value={responseMode} onChange={(e) => setResponseMode(e.target.value as ResponseMode)} className="rounded border border-beige bg-white px-2 py-1">
                {(Object.keys(RESPONSE_MODES) as ResponseMode[]).map((k) => <option key={k} value={k}>{RESPONSE_MODES[k].label}</option>)}
              </select>
            </>
          )}
          <label className="flex items-center gap-1">
            <input type="checkbox" checked={web} onChange={(e) => setWeb(e.target.checked)} /> Recherche web (sources autorisées)
          </label>
          {attachment && (
            <span className="flex items-center gap-1 rounded bg-vert-clair px-2 py-0.5">
              <FileText className="h-3 w-3" /> {attachment.name}
              <button type="button" aria-label="Retirer le document" onClick={() => setAttachment(null)}><X className="h-3 w-3" /></button>
            </span>
          )}
          {attachError && <span className="text-red-700">{attachError}</span>}
        </div>
        <div className="flex items-end gap-2">
          <label className="cursor-pointer rounded-md border border-beige p-2 hover:bg-vert-clair" title="Joindre un document (PDF, TXT, MD, CSV) à analyser">
            <Paperclip className="h-5 w-5" aria-hidden />
            <span className="sr-only">Joindre un document à analyser</span>
            <input type="file" className="sr-only" accept=".pdf,.txt,.md,.csv,application/pdf,text/plain,text/csv,text/markdown" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <label htmlFor={`q-${meta.sectionId}`} className="sr-only">Votre question</label>
          <textarea
            id={`q-${meta.sectionId}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={2}
            maxLength={4000}
            placeholder="Poser une question à l'IA de cette rubrique…"
            className="min-h-[44px] flex-1 resize-none rounded-md border border-beige px-3 py-2 text-sm"
          />
          {busy ? (
            <button type="button" onClick={() => abortRef.current?.abort()} className="rounded-md bg-terre p-2 text-white" aria-label="Arrêter la réponse">
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button type="submit" className="rounded-md bg-foret p-2 text-white disabled:opacity-50" disabled={!input.trim()} aria-label="Envoyer la question">
              <Send className="h-5 w-5" />
            </button>
          )}
        </div>
        <p className="mt-2 text-[11px] leading-snug text-ardoise/70">{meta.limits} L&apos;IA peut se tromper : vérifiez les sources citées. Conversations conservées uniquement sur cet appareil.</p>
      </form>
    </section>
  );

  if (variant === "inline") return <div className="h-[640px] overflow-hidden rounded-2xl border border-beige shadow-sm">{panel}</div>;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="no-print fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-foret px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-agri"
        aria-haspopup="dialog"
      >
        <Bot className="h-5 w-5" aria-hidden />
        <span className="hidden sm:inline">Poser une question à l&apos;IA de cette rubrique</span>
        <span className="sm:hidden">IA</span>
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={`Assistant ${meta.personaName}`} className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={() => setOpen(false)}>
          <div className="h-full w-full max-w-xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {panel}
          </div>
        </div>
      )}
    </>
  );
}
