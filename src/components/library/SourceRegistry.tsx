"use client";

import { useMemo, useState } from "react";
import type { Source } from "@/lib/types";
import { CATEGORY_LABELS, SOURCE_LEVEL_LABELS, SOURCE_STATUS_LABELS } from "@/content/sources";
import { Badge } from "@/components/ui/bits";

export function SourceRegistry({ sources }: { sources: Source[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [level, setLevel] = useState("");
  const [status, setStatus] = useState("");
  const [api, setApi] = useState(false);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return sources.filter(
      (s) =>
        (!n || `${s.name} ${s.organisation} ${s.domain}`.toLowerCase().includes(n)) &&
        (!cat || s.category === cat) &&
        (!level || String(s.level) === level) &&
        (!status || s.status === status) &&
        (!api || s.apiAvailable === true),
    );
  }, [sources, q, cat, level, status, api]);

  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3" role="search">
        <label className="text-sm">Rechercher<br /><input className={sel} value={q} onChange={(e) => setQ(e.target.value)} placeholder="nom, domaine…" /></label>
        <label className="text-sm">Catégorie<br />
          <select className={sel} value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Toutes</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="text-sm">Niveau<br />
          <select className={sel} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Tous</option>
            {Object.entries(SOURCE_LEVEL_LABELS).map(([k, v]) => <option key={k} value={k}>{k} — {v}</option>)}
          </select>
        </label>
        <label className="text-sm">Statut<br />
          <select className={sel} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Tous</option>
            {Object.entries(SOURCE_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={api} onChange={(e) => setApi(e.target.checked)} /> API vérifiée</label>
      </div>
      <p className="mt-3 text-sm text-ardoise/80" aria-live="polite">{list.length} source(s) sur {sources.length}</p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-vert-clair">
            <tr><th className="p-2">Source</th><th className="p-2">Catégorie</th><th className="p-2">Niveau</th><th className="p-2">Statut</th><th className="p-2">Dernière vérification</th><th className="p-2">API</th><th className="p-2">Licence</th></tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.id} id={s.id} className="border-b border-ardoise/10 align-top target:bg-beige">
                <td className="p-2">
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">{s.name}</a>
                  <div className="text-xs text-ardoise/70">{s.domain}{s.note ? ` — ${s.note}` : ""}</div>
                </td>
                <td className="p-2">{CATEGORY_LABELS[s.category]}</td>
                <td className="p-2">{s.level}</td>
                <td className="p-2"><Badge tone={s.status === "verifie" ? "vert" : s.status === "a_verifier" ? "beige" : "terre"}>{SOURCE_STATUS_LABELS[s.status]}</Badge></td>
                <td className="p-2">{s.lastCheckedAt ?? "jamais"}</td>
                <td className="p-2">{s.apiAvailable === true ? "oui (utilisée)" : s.apiAvailable === false ? "non" : "non vérifié"}</td>
                <td className="p-2 text-xs">{s.licence}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
