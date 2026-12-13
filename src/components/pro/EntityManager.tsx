"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Copy, Download, History, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { collection, optionLabel, recordLabel, type BaseRecord, type CollectionId, type Field } from "@/lib/pro/model";
import { deleteRecord, historyOf, list, businessFields, type Workspace } from "@/lib/pro/store";
import { createWithLinks, updateWithLinks } from "@/lib/pro/links";
import { toCsv } from "@/lib/pro/io";
import { download } from "@/lib/pro/files";
import { useWorkspace } from "@/lib/pro/use-workspace";
import { RecordForm } from "./RecordForm";

export function NatureBadge({ value }: { value: unknown }) {
  if (!value) return null;
  const map: Record<string, [string, string]> = {
    mesure: ["Mesuré", "bg-vert-clair text-foret"], reel: ["Réel", "bg-vert-clair text-foret"], declare: ["Déclaré", "bg-beige text-ardoise"],
    estime: ["Estimé", "bg-terre/10 text-terre"], prevision: ["Prévisionnel", "bg-ardoise/10 text-ardoise"],
  };
  const [l, cls] = map[String(value)] ?? [String(value), "bg-beige"];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{l}</span>;
}

export function cell(ws: Workspace, c: CollectionId, f: Field, r: BaseRecord): ReactNode {
  const v = r[f.key];
  if (v === undefined || v === "") return <span className="text-ardoise/40">—</span>;
  if (f.key === "nature" || f.key === "costNature") return <NatureBadge value={v} />;
  if (f.type === "select") return optionLabel(c, f.key, v);
  if (f.type === "ref") return recordLabel(f.ref!, ws.data[f.ref!].find((x) => x.id === v));
  if (f.type === "bool") return v ? "oui" : "non";
  if (Array.isArray(v)) return f.type === "files" ? `${v.length} fichier(s)` : v.join(", ");
  if (f.type === "number" && typeof v === "number") return `${v.toLocaleString("fr-FR")}${f.unit ? " " + f.unit : ""}`;
  return String(v);
}

function RecordHistory({ ws, c, id }: { ws: Workspace; c: CollectionId; id: string }) {
  const h = historyOf(ws, c, id);
  const labels = { create: "Création", update: "Modification", delete: "Mise à la corbeille", restore: "Restauration", purge: "Suppression définitive", farm: "Fiche" };
  return (
    <ol className="mt-2 space-y-1 border-l-2 border-beige pl-3 text-xs">
      {h.map((ch) => {
        const diff = ch.action === "update" && ch.before && ch.after
          ? collection(c).fields.filter((f) => JSON.stringify(ch.before![f.key]) !== JSON.stringify(ch.after![f.key])).map((f) => `${f.label} : ${String(ch.before![f.key] ?? "—")} → ${String(ch.after![f.key] ?? "—")}`)
          : [];
        return (
          <li key={ch.id}>
            <strong>{labels[ch.action]}</strong> le {new Date(ch.at).toLocaleString("fr-FR")} par {ch.author} ({ch.origin}){ch.revertedBy ? " — annulée depuis" : ""}
            {diff.length > 0 && <div className="text-ardoise/80">{diff.join(" ; ")}</div>}
          </li>
        );
      })}
    </ol>
  );
}

interface Props {
  collection: CollectionId;
  /** Colonnes affichées (clés de champs) ; par défaut les premiers champs non avancés */
  columns?: string[];
  /** Champs proposés comme filtres (select ou ref) */
  filters?: string[];
  /** Valeurs préremplies d'un nouvel enregistrement */
  defaults?: Record<string, unknown>;
  /** Restreint la liste (ex. lot sélectionné) */
  where?: (r: BaseRecord) => boolean;
  sort?: (a: BaseRecord, b: BaseRecord) => number;
  title?: string;
  emptyText?: string;
  /** Appelé après une création réussie (ex. proposer un mouvement de stock) */
  onCreated?: (r: BaseRecord) => void;
  extraActions?: (r: BaseRecord) => ReactNode;
  addLabel?: string;
}

const FEMININE = new Set(["intervention", "observation", "analyse", "irrigation", "installation", "culture", "campagne", "parcelle", "récolte", "dépense", "recette", "tâche"]);
const byDateDesc = (a: BaseRecord, b: BaseRecord) => String(b.date ?? b.sampledOn ?? b.createdAt).localeCompare(String(a.date ?? a.sampledOn ?? a.createdAt));

/** Liste filtrable + formulaire d'ajout, modification, duplication, corbeille, historique et export. */
export function EntityManager({ collection: c, columns, filters = [], defaults = {}, where, sort = byDateDesc, title, emptyText, onCreated, extraActions, addLabel }: Props) {
  const { ws, apply } = useWorkspace();
  const def = collection(c);
  const [q, setQ] = useState("");
  const [fv, setFv] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ id?: string; initial: Record<string, unknown>; origin?: "duplication" | "saisie" } | null>(null);
  const [hist, setHist] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const cols = (columns ?? def.fields.filter((f) => !f.advanced && f.type !== "textarea" && f.type !== "files" && f.type !== "geometry").slice(0, 5).map((f) => f.key))
    .map((k) => def.fields.find((f) => f.key === k)!).filter(Boolean);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return list(ws, c)
      .filter((r) => !where || where(r))
      .filter((r) => Object.entries(fv).every(([k, v]) => !v || String(r[k] ?? "") === v))
      .filter((r) => !needle || JSON.stringify(businessFields(r)).toLowerCase().includes(needle) || recordLabel(c, r).toLowerCase().includes(needle))
      .sort(sort);
  }, [ws, c, q, fv, where, sort]);

  const save = (fields: Record<string, unknown>) => {
    if (editing?.id) {
      const err = apply((w, ctx) => updateWithLinks(w, c, editing.id!, fields, ctx));
      if (!err) { setEditing(null); setMsg(`${def.singular[0].toUpperCase()}${def.singular.slice(1)} modifié(e).`); }
      return err;
    }
    let created: BaseRecord | undefined;
    const err = apply((w, ctx) => {
      const [n, r] = createWithLinks(w, c, fields, { ...ctx, origin: editing?.origin ?? "saisie" });
      created = r;
      return n;
    });
    if (!err) { setEditing(null); setMsg(`${def.singular[0].toUpperCase()}${def.singular.slice(1)} enregistré(e).`); if (created) onCreated?.(created); }
    return err;
  };

  return (
    <section aria-label={title ?? def.label} className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {title && <h2 className="mr-auto text-xl font-semibold">{title}</h2>}
        <button onClick={() => { setEditing({ initial: { ...defaults } }); setMsg(null); }} className="inline-flex items-center gap-2 rounded-xl bg-foret px-4 py-3 font-medium text-white">
          <Plus className="h-4 w-4" aria-hidden /> {addLabel ?? `Ajouter ${FEMININE.has(def.singular) ? "une" : "un"} ${def.singular}`}
        </button>
        <button onClick={() => download(`${c}.csv`, toCsv(ws, c, rows), "text/csv;charset=utf-8")} disabled={!rows.length} className="inline-flex items-center gap-2 rounded-xl border border-beige px-3 py-3 text-sm disabled:opacity-50">
          <Download className="h-4 w-4" aria-hidden /> CSV
        </button>
      </div>
      {msg && <p className="rounded-xl bg-vert-clair p-3 text-sm" role="status">{msg}</p>}
      {editing && (
        <div className="rounded-2xl border border-agri bg-white p-4">
          <h3 className="mb-3 font-semibold">{editing.id ? "Modifier" : editing.origin === "duplication" ? "Dupliquer" : "Nouveau"} : {def.singular}</h3>
          <RecordForm key={editing.id ?? JSON.stringify(editing.initial)} ws={ws} collection={c} initial={editing.initial} advanced={ws.settings.uiMode === "avance"} onSubmit={save} onCancel={() => setEditing(null)} />
        </div>
      )}
      {list(ws, c).length > 0 && (
        <div className="flex flex-wrap gap-2">
          <label className="relative flex-1 min-w-48">
            <span className="sr-only">Rechercher dans {def.label.toLowerCase()}</span>
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-ardoise/50" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" className="w-full rounded-xl border border-beige py-3 pl-9 pr-3" />
          </label>
          {filters.map((k) => {
            const f = def.fields.find((x) => x.key === k)!;
            const opts = f.type === "ref" ? list(ws, f.ref!).map((r) => [r.id, recordLabel(f.ref!, r)] as const) : f.options ?? [];
            return (
              <select key={k} aria-label={`Filtrer par ${f.label.toLowerCase()}`} value={fv[k] ?? ""} onChange={(e) => setFv((x) => ({ ...x, [k]: e.target.value }))} className="rounded-xl border border-beige px-3 py-3 text-sm">
                <option value="">{f.label} : tous</option>
                {opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            );
          })}
        </div>
      )}
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-beige p-6 text-center text-ardoise/80">{list(ws, c).length ? "Aucun résultat avec ces filtres." : emptyText ?? `Aucun(e) ${def.singular} enregistré(e).`}</p>
      ) : (
        <ul className="divide-y divide-beige rounded-2xl border border-beige bg-white">
          {rows.map((r) => (
            <li key={r.id} className="p-3">
              <div className="flex flex-wrap items-start gap-x-4 gap-y-1">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{recordLabel(c, r)}</p>
                  <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ardoise/80">
                    {cols.map((f) => <div key={f.key} className="flex gap-1"><dt className="text-ardoise/60">{f.label} :</dt><dd>{cell(ws, c, f, r)}</dd></div>)}
                    {r.origin !== "saisie" && <div className="text-xs text-ardoise/60">origine : {r.origin}</div>}
                  </dl>
                </div>
                <div className="flex flex-wrap gap-1">
                  {extraActions?.(r)}
                  <button onClick={() => setEditing({ id: r.id, initial: businessFields(r) })} className="rounded-lg p-2 hover:bg-vert-clair" aria-label={`Modifier ${recordLabel(c, r)}`}><Pencil className="h-4 w-4" aria-hidden /></button>
                  <button onClick={() => { const { date: _d, ...rest } = businessFields(r); void _d; setEditing({ initial: { ...rest, ...(def.fields.some((f) => f.key === "date") ? { date: new Date().toISOString().slice(0, 10) } : {}) }, origin: "duplication" }); }} className="rounded-lg p-2 hover:bg-vert-clair" aria-label={`Dupliquer ${recordLabel(c, r)}`}><Copy className="h-4 w-4" aria-hidden /></button>
                  <button onClick={() => setHist(hist === r.id ? null : r.id)} className="rounded-lg p-2 hover:bg-vert-clair" aria-label={`Historique de ${recordLabel(c, r)}`}><History className="h-4 w-4" aria-hidden /></button>
                  <button onClick={() => { if (confirm(`Mettre « ${recordLabel(c, r)} » à la corbeille ? Vous pourrez le restaurer depuis Données.`)) { setMsg(apply((w, ctx) => deleteRecord(w, c, r.id, ctx)) ?? "Mis à la corbeille (restaurable dans Données)."); } }} className="rounded-lg p-2 hover:bg-red-50" aria-label={`Mettre ${recordLabel(c, r)} à la corbeille`}><Trash2 className="h-4 w-4" aria-hidden /></button>
                </div>
              </div>
              {hist === r.id && <RecordHistory ws={ws} c={c} id={r.id} />}
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-ardoise/60">{rows.length} élément(s) affiché(s).</p>
    </section>
  );
}
