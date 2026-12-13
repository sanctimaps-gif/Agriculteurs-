"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { collection, recordLabel, type CollectionId } from "@/lib/pro/model";
import { list } from "@/lib/pro/store";
import { createWithLinks } from "@/lib/pro/links";
import { today, useWorkspace } from "@/lib/pro/use-workspace";
import { RecordForm } from "./RecordForm";

/**
 * Saisie rapide depuis n'importe quelle page : formulaire court, date du jour préremplie,
 * modèles d'intervention, reprise de la dernière parcelle utilisée.
 */
export function QuickEntry({ kind, onClose }: { kind: CollectionId; onClose: () => void }) {
  const { ws, apply } = useWorkspace();
  const [done, setDone] = useState<string | null>(null);
  const [tpl, setTpl] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  const last = list(ws, "activities").sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const template = list(ws, "templates").find((t) => t.id === tpl);
  const base: Record<string, unknown> = kind === "tasks" ? { date: today(), status: "a_faire", priority: "normale" } : { date: today() };
  if (kind === "activities" && last?.plotId) base.plotId = last.plotId;
  if (kind === "activities" && ws.settings.currentMember) base.operator = ws.settings.currentMember;
  if (template) {
    const { name: _n, ...rest } = template;
    void _n;
    for (const k of ["type", "product", "quantity", "unit", "equipmentId", "durationH", "notes"]) if (rest[k] !== undefined) base[k] = rest[k];
  }
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[min(42rem,calc(100vw-1rem))] rounded-2xl p-0 backdrop:bg-black/40" aria-label={`Saisie rapide : ${collection(kind).singular}`}>
      <div className="max-h-[90vh] overflow-y-auto p-5">
        <div className="mb-4 flex items-center gap-2">
          <h2 className="mr-auto text-xl font-semibold">Saisie rapide : {collection(kind).singular}</h2>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-vert-clair" aria-label="Fermer"><X className="h-5 w-5" aria-hidden /></button>
        </div>
        {kind === "activities" && list(ws, "templates").length > 0 && (
          <div className="mb-4">
            <label htmlFor="qe-tpl" className="mb-1 block text-sm font-medium">Partir d’un modèle</label>
            <select id="qe-tpl" value={tpl} onChange={(e) => setTpl(e.target.value)} className="w-full rounded-xl border border-beige px-3 py-3">
              <option value="">— aucun —</option>
              {list(ws, "templates").map((t) => <option key={t.id} value={t.id}>{recordLabel("templates", t)}</option>)}
            </select>
          </div>
        )}
        {done ? (
          <div className="space-y-3">
            <p className="rounded-xl bg-vert-clair p-3" role="status">{done}</p>
            <div className="flex gap-2">
              <button onClick={() => setDone(null)} className="rounded-xl bg-foret px-4 py-3 text-white">Saisir une autre</button>
              <button onClick={onClose} className="rounded-xl border border-beige px-4 py-3">Fermer</button>
            </div>
          </div>
        ) : (
          <RecordForm
            key={tpl}
            ws={ws}
            collection={kind}
            initial={base}
            onCancel={onClose}
            onSubmit={(fields) => {
              const err = apply((w, ctx) => createWithLinks(w, kind, fields, { ...ctx, origin: template ? "modele" : "saisie" })[0]);
              if (!err) setDone(`Enregistré sur l'appareil le ${new Date().toLocaleString("fr-FR")}.`);
              return err;
            }}
          />
        )}
      </div>
    </dialog>
  );
}
