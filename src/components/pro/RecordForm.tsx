"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Mic, Paperclip, X } from "lucide-react";
import { cleanDraft, collection, recordLabel, type CollectionId, type Field } from "@/lib/pro/model";
import { list, type Workspace } from "@/lib/pro/store";
import { putFile, resizeImage } from "@/lib/pro/files";

const input = "w-full rounded-xl border border-beige bg-white px-3 py-3 text-base focus:border-agri focus:outline-none";

/** Dictée vocale facultative (API du navigateur ; l'audio peut être traité par l'éditeur du navigateur). */
function Dictation({ onText }: { onText: (t: string) => void }) {
  const [on, setOn] = useState(false);
  const [supported, setSupported] = useState(false);
  const rec = useRef<{ stop: () => void } | null>(null);
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);
  if (!supported) return null;
  const start = () => {
    const w = window as unknown as Record<string, new () => { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void; stop: () => void }>;
    const R = w.SpeechRecognition || w.webkitSpeechRecognition;
    const r = new R();
    r.lang = "fr-FR";
    r.interimResults = false;
    r.onresult = (e) => onText(Array.from(e.results).map((x) => x[0].transcript).join(" "));
    r.onend = () => setOn(false);
    r.start();
    rec.current = r;
    setOn(true);
  };
  return (
    <button type="button" onClick={() => (on ? rec.current?.stop() : start())} className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs ${on ? "bg-red-50 text-red-800" : "bg-vert-clair text-foret"}`}
      title="Dictée vocale facultative : selon le navigateur, l'audio peut être transmis au service de reconnaissance de son éditeur.">
      <Mic className="h-3.5 w-3.5" aria-hidden /> {on ? "Arrêter la dictée" : "Dicter"}
    </button>
  );
}

function FilesInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr(null);
    try {
      const ids: string[] = [];
      for (const f of Array.from(files)) ids.push(await putFile(await resizeImage(f), f.name));
      onChange([...value, ...ids]);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Ajout impossible");
    } finally { setBusy(false); }
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-beige bg-white px-3 py-3 text-sm">
          <Camera className="h-4 w-4" aria-hidden /> Photo
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => add(e.target.files)} />
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-beige bg-white px-3 py-3 text-sm">
          <Paperclip className="h-4 w-4" aria-hidden /> Fichier
          <input type="file" className="sr-only" onChange={(e) => add(e.target.files)} />
        </label>
      </div>
      {busy && <p className="mt-1 text-xs">Enregistrement sur l’appareil…</p>}
      {err && <p className="mt-1 text-xs text-red-800" role="alert">{err}</p>}
      {value.length > 0 && <p className="mt-1 text-xs text-ardoise/80">{value.length} fichier(s) joint(s), stocké(s) sur cet appareil. <button type="button" className="underline" onClick={() => onChange([])}>Retirer</button></p>}
    </div>
  );
}

export function FieldInput({ f, value, onChange, ws, idPrefix }: { f: Field; value: unknown; onChange: (v: unknown) => void; ws: Workspace; idPrefix: string }) {
  const id = `${idPrefix}-${f.key}`;
  const label = (
    <label htmlFor={id} className="mb-1 flex items-center justify-between gap-2 text-sm font-medium">
      <span>{f.label}{f.unit ? ` (${f.unit})` : ""} {f.required ? <span className="text-terre" aria-label="obligatoire">*</span> : <span className="font-normal text-ardoise/60">facultatif</span>}</span>
      {f.type === "textarea" && <Dictation onText={(t) => onChange(`${value ? value + " " : ""}${t}`)} />}
    </label>
  );
  const help = f.help && <p className="mt-1 text-xs text-ardoise/70">{f.help}</p>;
  const v = value === undefined || value === null ? "" : value;
  let control;
  switch (f.type) {
    case "textarea": control = <textarea id={id} className={input} rows={3} value={String(v)} onChange={(e) => onChange(e.target.value)} />; break;
    case "number": control = <input id={id} className={input} inputMode="decimal" value={String(v)} onChange={(e) => onChange(e.target.value)} />; break;
    case "date": control = <input id={id} type="date" className={input} value={String(v)} onChange={(e) => onChange(e.target.value)} />; break;
    case "time": control = <input id={id} type="time" className={input} value={String(v)} onChange={(e) => onChange(e.target.value)} />; break;
    case "bool": return (
      <label className="flex items-center gap-3 py-2 text-sm"><input id={id} type="checkbox" className="h-5 w-5" checked={!!value} onChange={(e) => onChange(e.target.checked)} /> {f.label}</label>
    );
    case "select": control = (
      <select id={id} className={input} value={String(v)} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {f.options!.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
    ); break;
    case "ref": {
      const opts = list(ws, f.ref!);
      control = (
        <select id={id} className={input} value={String(v)} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {opts.map((r) => <option key={r.id} value={r.id}>{recordLabel(f.ref!, r)}</option>)}
        </select>
      );
      if (!opts.length) control = <>{control}<p className="mt-1 text-xs text-ardoise/70">Aucun élément « {collection(f.ref!).label.toLowerCase()} » enregistré.</p></>;
      break;
    }
    case "tags": control = <input id={id} className={input} value={Array.isArray(v) ? v.join(", ") : String(v)} onChange={(e) => onChange(e.target.value)} placeholder="séparés par des virgules" />; break;
    case "files": return <div>{label}<FilesInput value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} />{help}</div>;
    case "geometry": return null;
    default: control = <input id={id} className={input} value={String(v)} onChange={(e) => onChange(e.target.value)} />;
  }
  return <div>{label}{control}{help}</div>;
}

interface Props {
  ws: Workspace;
  collection: CollectionId;
  initial?: Record<string, unknown>;
  advanced?: boolean;
  submitLabel?: string;
  onSubmit: (fields: Record<string, unknown>) => string | null;
  onCancel?: () => void;
}

/** Formulaire généré depuis la description des champs : court par défaut, « Plus de champs » à la demande. */
export function RecordForm({ ws, collection: c, initial = {}, advanced = false, submitLabel = "Enregistrer", onSubmit, onCancel }: Props) {
  const [draft, setDraft] = useState<Record<string, unknown>>(initial);
  const [more, setMore] = useState(advanced || collection(c).fields.some((f) => f.advanced && initial[f.key] !== undefined));
  const [error, setError] = useState<string | null>(null);
  const fields = collection(c).fields.filter((f) => f.type !== "geometry" && (!f.showIf || f.showIf(draft)));
  const visible = fields.filter((f) => more || !f.advanced);
  const hidden = fields.length - visible.length;
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const err = onSubmit(cleanDraft(c, draft));
        setError(err);
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {visible.map((f) => (
          <div key={f.key} className={f.type === "textarea" || f.type === "files" ? "sm:col-span-2" : ""}>
            <FieldInput f={f} ws={ws} idPrefix={c} value={draft[f.key]} onChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))} />
          </div>
        ))}
      </div>
      {hidden > 0 && <button type="button" className="text-sm text-agri underline" onClick={() => setMore(true)}>Plus de champs ({hidden} facultatifs)</button>}
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="rounded-xl bg-foret px-5 py-3 font-medium text-white">{submitLabel}</button>
        {onCancel && <button type="button" onClick={onCancel} className="inline-flex items-center gap-1 rounded-xl border border-beige px-4 py-3"><X className="h-4 w-4" aria-hidden /> Annuler</button>}
      </div>
    </form>
  );
}
