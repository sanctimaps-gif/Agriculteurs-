"use client";

import { useEffect, useMemo, useState } from "react";
import { Send, Sparkles, WifiOff } from "lucide-react";
import { Markdown } from "@/components/ui/Markdown";
import { STATIC_DEMO, withBase } from "@/lib/runtime";
import type { PrivatePassage } from "@/lib/knowledge/types";
import { buildIndex, extractiveAnswer, passageLabel, retrieve } from "@/lib/knowledge/retrieve";
import { loadPassagesClient } from "@/lib/knowledge/client";

type Mode = "generatif" | "hors_ligne";
interface Citation { docName: string; page: number | null; cited: string }
interface Msg { role: "user" | "assistant"; content: string; citations?: Citation[]; mode?: Mode }

/** Conversation avec la base documentaire (lecture seule) d'un assistant. */
export function DocumentChat({ collectionId, name }: { collectionId: string; name: string }) {
  const [aiReady, setAiReady] = useState<boolean | null>(STATIC_DEMO ? false : null);
  const [mode, setMode] = useState<Mode>("hors_ligne");
  const [passages, setPassages] = useState<PrivatePassage[] | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const index = useMemo(() => (passages ? buildIndex(passages) : null), [passages]);

  useEffect(() => {
    if (STATIC_DEMO) return;
    fetch(withBase("/api/documents")).then((r) => r.json()).then((j) => {
      setAiReady(Boolean(j.configured));
      if (j.configured) setMode("generatif");
    }).catch(() => setAiReady(false));
  }, []);

  async function offline(question: string): Promise<Msg> {
    let ps = passages;
    if (!ps) {
      ps = await loadPassagesClient(collectionId);
      setPassages(ps);
    }
    const hits = retrieve(index ?? buildIndex(ps), question, 8);
    return { role: "assistant", mode: "hors_ligne", content: extractiveAnswer(question, hits), citations: hits.slice(0, 5).map((h) => ({ docName: h.passage.docName, page: h.passage.page, cited: h.passage.text.slice(0, 300) })) };
  }

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    const question = q.trim();
    if (!question || busy) return;
    setQ("");
    setErr(null);
    const history: Msg[] = [...msgs, { role: "user", content: question }];
    setMsgs(history);
    setBusy(true);
    try {
      if (mode === "hors_ligne" || !aiReady) {
        const a = await offline(question);
        setMsgs([...history, a]);
        return;
      }
      setMsgs([...history, { role: "assistant", content: "", citations: [], mode: "generatif" }]);
      const res = await fetch(withBase("/api/documents"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collectionId, messages: history.slice(-10).map((m) => ({ role: m.role, content: m.content || "…" })) }),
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
            if (ev.type === "citation" && !last.citations?.some((c) => c.cited === ev.citation.cited)) last.citations = [...(last.citations ?? []), ev.citation];
            if (ev.type === "error") last.content += `\n\n_${ev.message}_`;
            copy[copy.length - 1] = last;
            return copy;
          });
        }
      }
    } catch (x) {
      setErr(x instanceof Error ? x.message : String(x));
      try {
        const a = await offline(question);
        setMsgs([...history, a]);
      } catch {
        /* message d'erreur déjà affiché */
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 rounded-xl bg-creme p-4">
      <fieldset className="flex flex-wrap gap-2 text-sm">
        <legend className="sr-only">Mode de réponse</legend>
        <label className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 ${mode === "hors_ligne" ? "border-foret bg-vert-clair" : "border-ardoise/20 bg-white"}`}>
          <input type="radio" name={`mode-${collectionId}`} className="sr-only" checked={mode === "hors_ligne"} onChange={() => setMode("hors_ligne")} />
          <WifiOff className="h-4 w-4" aria-hidden /> Hors ligne : extraits exacts
        </label>
        <label className={`flex items-center gap-2 rounded-full border px-3 py-1.5 ${aiReady ? "cursor-pointer bg-white" : "cursor-not-allowed opacity-50"} ${mode === "generatif" ? "border-foret bg-vert-clair" : "border-ardoise/20"}`}>
          <input type="radio" name={`mode-${collectionId}`} className="sr-only" disabled={!aiReady} checked={mode === "generatif"} onChange={() => setMode("generatif")} />
          <Sparkles className="h-4 w-4" aria-hidden /> Réponse rédigée par l&apos;IA
        </label>
      </fieldset>
      <p className="mt-2 text-xs text-ardoise/75">
        {mode === "hors_ligne"
          ? "La recherche se fait dans votre navigateur ; la réponse est faite de phrases tirées mot pour mot des documents."
          : "L'IA rédige à partir des seuls passages trouvés dans ces documents, sans recherche web."}
        {aiReady === false && (STATIC_DEMO ? " Réponse rédigée indisponible dans la démonstration statique." : " Réponse rédigée non configurée sur ce serveur.")}
      </p>
      <div className="mt-3 space-y-3" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-auto max-w-[85%] rounded-2xl bg-foret px-4 py-2 text-white" : "rounded-2xl bg-white p-4"}>
            {m.role === "user" ? m.content : (
              <>
                {m.content ? <Markdown text={m.content} /> : <p className="text-sm text-ardoise/70">…</p>}
                {!!m.citations?.length && (
                  <details className="mt-3 text-sm" open={m.mode === "generatif"}>
                    <summary className="cursor-pointer font-semibold">Passages utilisés ({m.citations.length})</summary>
                    <ul className="mt-2 space-y-2">
                      {m.citations.map((c, j) => (
                        <li key={j} className="rounded-lg border border-beige p-2">
                          <p className="text-xs font-semibold text-terre">{passageLabel({ docName: c.docName, page: c.page } as PrivatePassage)}</p>
                          <p className="mt-1 text-xs text-ardoise/85">« {c.cited.trim()}{c.cited.length >= 300 ? "…" : ""} »</p>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </>
            )}
          </div>
        ))}
      </div>
      {err && <p className="mt-2 text-sm text-red-800" role="alert">{err}</p>}
      <form onSubmit={ask} className="mt-3 flex gap-2">
        <label className="sr-only" htmlFor={`q-${collectionId}`}>Question à {name}</label>
        <input id={`q-${collectionId}`} value={q} onChange={(e) => setQ(e.target.value)} maxLength={2000} placeholder={`Question à ${name} sur ses documents…`}
          className="w-full rounded-lg border border-ardoise/20 bg-white px-3 py-2 text-sm" />
        <button type="submit" disabled={!q.trim() || busy} className="flex items-center gap-1 rounded-full bg-foret px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          <Send className="h-4 w-4" aria-hidden /> Envoyer
        </button>
      </form>
    </div>
  );
}
