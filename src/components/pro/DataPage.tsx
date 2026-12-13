"use client";

import Link from "next/link";
import { useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { COLLECTION_IDS, collection, recordLabel, type CollectionId } from "@/lib/pro/model";
import { emptyWorkspace, parseWorkspace, purgeRecord, restoreRecord, revertChange, type Workspace } from "@/lib/pro/store";
import { mergeWorkspaces, resolveConflict, MergeError, type Conflict } from "@/lib/pro/merge";
import { guessMapping, importCsv, parseCsv, toCsv } from "@/lib/pro/io";
import { ALERT_LABELS, type AlertKind } from "@/lib/pro/alerts";
import { download, listFiles, deleteFile } from "@/lib/pro/files";
import { storageUsage, useWorkspace } from "@/lib/pro/use-workspace";
import { MODULES } from "@/lib/pro/profiles";
import { withBase } from "@/lib/runtime";
import { ModuleHeader } from "./ModuleHeader";

const box = "rounded-2xl border border-beige bg-white p-4 text-sm";
const btn = "inline-flex items-center gap-2 rounded-xl border border-beige px-3 py-2";

function Backup() {
  const { ws, apply, replace, exists } = useWorkspace();
  const [msg, setMsg] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const exportAll = () => {
    const now = new Date().toISOString();
    const next = { ...ws, sync: { ...ws.sync, lastExportAt: now } };
    download(`agriterre-exploitation-${now.slice(0, 10)}.json`, JSON.stringify(next, null, 1), "application/json");
    replace(next);
    setMsg("Sauvegarde téléchargée. Les photos et fichiers joints restent sur l’appareil (non inclus).");
  };
  const load = async (f: File | undefined, mode: "fusion" | "remplacer") => {
    if (!f) return;
    try {
      const incoming = parseWorkspace(JSON.parse(await f.text()));
      if (mode === "remplacer" || !exists) {
        if (exists && !confirm("Remplacer toutes les données de cet appareil par ce fichier ? Pensez à exporter d’abord une sauvegarde.")) return;
        replace(incoming);
        setMsg(`Fichier chargé : ${incoming.farm?.name ?? "exploitation"}.`);
        return;
      }
      const r = mergeWorkspaces(ws, incoming);
      replace(r.workspace);
      setConflicts(r.conflicts);
      setMsg(`Fusion : ${r.added} ajout(s), ${r.updated} mise(s) à jour, ${r.unchanged} identique(s), ${r.conflicts.length} conflit(s) à trancher.`);
    } catch (e) {
      setMsg(e instanceof MergeError ? e.message : "Fichier invalide ou altéré : rien n’a été modifié.");
    }
  };
  return (
    <section className={box} aria-label="Sauvegarde et synchronisation">
      <h2 className="text-xl font-semibold">Sauvegarde et synchronisation entre appareils</h2>
      <p className="mt-1 text-ardoise/80">Sans compte configuré, vos données ne sont que sur cet appareil. Pour les retrouver sur un autre appareil : exportez le fichier ici, puis « fusionnez-le » sur l’autre. Les modifications faites des deux côtés sur un même élément sont présentées comme conflits : vous choisissez, rien n’est écrasé en silence.</p>
      <dl className="mt-2 grid gap-1 sm:grid-cols-3">
        <div><dt className="text-ardoise/60">Dernière modification</dt><dd>{ws.sync.lastChangeAt ? new Date(ws.sync.lastChangeAt).toLocaleString("fr-FR") : "—"}</dd></div>
        <div><dt className="text-ardoise/60">Dernière sauvegarde</dt><dd>{ws.sync.lastExportAt ? new Date(ws.sync.lastExportAt).toLocaleString("fr-FR") : "jamais"}</dd></div>
        <div><dt className="text-ardoise/60">Dernière fusion</dt><dd>{ws.sync.lastMergeAt ? new Date(ws.sync.lastMergeAt).toLocaleString("fr-FR") : "jamais"}</dd></div>
      </dl>
      <p className="mt-1 text-xs">Synchronisation automatique via un compte : <strong>en attente de configuration externe</strong> (Supabase). État : non synchronisé.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={exportAll} disabled={!exists} className={`${btn} bg-foret text-white disabled:opacity-50`}><Download className="h-4 w-4" aria-hidden /> Exporter toutes mes données (JSON)</button>
        <label className={`${btn} cursor-pointer`}><Upload className="h-4 w-4" aria-hidden /> Fusionner un fichier<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { load(e.target.files?.[0], "fusion"); e.target.value = ""; }} /></label>
        <label className={`${btn} cursor-pointer`}><Upload className="h-4 w-4" aria-hidden /> Remplacer par un fichier<input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => { load(e.target.files?.[0], "remplacer"); e.target.value = ""; }} /></label>
      </div>
      {msg && <p className="mt-2 rounded-xl bg-vert-clair p-2" role="status">{msg}</p>}
      {conflicts.length > 0 && (
        <div className="mt-3 space-y-2">
          <h3 className="font-semibold">Conflits à trancher</h3>
          {conflicts.map((c) => (
            <div key={c.collection + c.id} className="rounded-xl border border-terre p-3">
              <p className="font-medium">{collection(c.collection).singular} : {recordLabel(c.collection, c.local)}</p>
              <div className="mt-1 grid gap-2 sm:grid-cols-2">
                {(["local", "remote"] as const).map((side) => (
                  <div key={side} className="rounded-lg bg-creme p-2 text-xs">
                    <p className="font-semibold">{side === "local" ? "Cet appareil" : "Fichier importé"} — modifié le {new Date(c[side].updatedAt).toLocaleString("fr-FR")} par {c[side].author}</p>
                    <ul>{collection(c.collection).fields.filter((f) => JSON.stringify(c.local[f.key]) !== JSON.stringify(c.remote[f.key])).map((f) => <li key={f.key}>{f.label} : {String(c[side][f.key] ?? "—")}</li>)}</ul>
                    <button onClick={() => { apply((w, ctx) => resolveConflict(w, c, side, ctx.author)); setConflicts((x) => x.filter((y) => y !== c)); }} className="mt-1 rounded-lg bg-foret px-2 py-1 text-white">Garder cette version</button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function CsvIO() {
  const { ws, apply } = useWorkspace();
  const [c, setC] = useState<CollectionId>("plots");
  const [rows, setRows] = useState<string[][] | null>(null);
  const [map, setMap] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const fields = collection(c).fields.filter((f) => !["geometry", "files", "ref"].includes(f.type));
  return (
    <section className={box} aria-label="Import et export CSV">
      <h2 className="text-xl font-semibold">Import et export CSV (tableur)</h2>
      <p className="mt-1 text-ardoise/80">Format ouvert : séparateur « ; », UTF-8, compatible tableurs (Excel, LibreOffice). Import depuis un autre logiciel : exportez-y un CSV, puis associez les colonnes. Les lignes invalides sont listées et ignorées.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="csv-c">Type de données</label>
        <select id="csv-c" value={c} onChange={(e) => { setC(e.target.value as CollectionId); setRows(null); }} className="rounded-xl border border-beige px-3 py-2">{COLLECTION_IDS.map((x) => <option key={x} value={x}>{collection(x).label}</option>)}</select>
        <button onClick={() => download(`${c}.csv`, toCsv(ws, c), "text/csv;charset=utf-8")} className={btn}><Download className="h-4 w-4" aria-hidden /> Exporter</button>
        <label className={`${btn} cursor-pointer`}><Upload className="h-4 w-4" aria-hidden /> Importer un CSV<input type="file" accept=".csv,text/csv" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const r = parseCsv(await f.text()); setRows(r); setMap(guessMapping(c, r[0] ?? [])); setMsg(null); e.target.value = ""; }} /></label>
      </div>
      {rows && rows.length > 0 && (
        <div className="mt-3">
          <p>{rows.length - 1} ligne(s). Associez les colonnes :</p>
          <div className="mt-1 grid gap-1 sm:grid-cols-2">{rows[0].map((h, i) => (
            <label key={i} className="flex items-center gap-2"><span className="w-40 truncate">{h || `colonne ${i + 1}`}</span>
              <select value={map[i] ?? ""} onChange={(e) => setMap({ ...map, [i]: e.target.value })} className="flex-1 rounded-lg border border-beige px-2 py-1"><option value="">— ignorer —</option>{fields.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}</select>
            </label>))}
          </div>
          <button className="mt-2 rounded-xl bg-foret px-4 py-2 text-white" onClick={() => {
            let rep: ReturnType<typeof importCsv> | undefined;
            const err = apply((w, ctx) => { rep = importCsv(w, c, rows, Object.fromEntries(Object.entries(map).filter(([, v]) => v)), ctx); return rep.workspace; });
            setMsg(err ?? `${rep!.imported} ligne(s) importée(s).${rep!.errors.length ? ` Lignes ignorées : ${rep!.errors.slice(0, 10).map((e) => `${e.line} (${e.message})`).join(" ; ")}` : ""}`);
            setRows(null);
          }}>Importer</button>
        </div>
      )}
      {msg && <p className="mt-2 rounded-xl bg-vert-clair p-2" role="status">{msg}</p>}
      <p className="mt-2 text-xs text-ardoise/60">Excel natif (.xlsx), PDF et shapefile ne sont pas importés directement : voir la documentation des formats (docs/INTEGRATIONS.md). Les références (parcelle, culture…) ne sont pas importées par CSV.</p>
    </section>
  );
}

const ACTION = { create: "Création", update: "Modification", delete: "Corbeille", restore: "Restauration", purge: "Suppression définitive", farm: "Fiche exploitation" };

function Journal() {
  const { ws, apply } = useWorkspace();
  const [n, setN] = useState(30);
  const [msg, setMsg] = useState<string | null>(null);
  const items = [...ws.journal].reverse();
  return (
    <section className={box} aria-label="Journal des modifications">
      <h2 className="text-xl font-semibold">Journal des modifications</h2>
      <p className="mt-1 text-ardoise/80">{ws.journal.length} modification(s) conservée(s), avec date, auteur et origine. Annuler une modification crée une nouvelle version : l’historique n’est jamais réécrit.</p>
      {msg && <p className="mt-2 rounded-xl bg-vert-clair p-2" role="status">{msg}</p>}
      <ol className="mt-2 divide-y divide-beige">
        {items.slice(0, n).map((j) => (
          <li key={j.id} className="flex flex-wrap items-center gap-2 py-1.5">
            <span className="w-36 text-xs text-ardoise/60">{new Date(j.at).toLocaleString("fr-FR")}</span>
            <span className="flex-1"><strong>{ACTION[j.action]}</strong> {j.collection ? `· ${collection(j.collection).singular} « ${recordLabel(j.collection, (j.after ?? j.before) as never)} »` : ""} <span className="text-xs text-ardoise/60">par {j.author} ({j.origin}){j.revertedBy ? " · annulée" : ""}</span></span>
            {!j.revertedBy && j.action !== "purge" && !(j.action === "farm" && !j.before) && (
              <button onClick={() => { if (confirm("Annuler cette modification ?")) setMsg(apply((w, ctx) => revertChange(w, j.id, ctx)) ?? "Modification annulée."); }} className="inline-flex items-center gap-1 rounded-lg border border-beige px-2 py-1 text-xs"><RotateCcw className="h-3.5 w-3.5" aria-hidden /> Annuler</button>
            )}
          </li>
        ))}
      </ol>
      {items.length > n && <button onClick={() => setN(n + 50)} className="mt-2 text-agri underline">Afficher plus</button>}
    </section>
  );
}

function Trash() {
  const { ws, apply } = useWorkspace();
  const items = COLLECTION_IDS.flatMap((c) => ws.data[c].filter((r) => r.deletedAt).map((r) => ({ c, r })));
  return (
    <section className={box} aria-label="Corbeille">
      <h2 className="text-xl font-semibold">Corbeille ({items.length})</h2>
      {!items.length ? <p className="mt-1 text-ardoise/70">Vide.</p> : (
        <ul className="mt-2 divide-y divide-beige">{items.map(({ c, r }) => (
          <li key={r.id} className="flex flex-wrap items-center gap-2 py-1.5">
            <span className="flex-1">{collection(c).singular} « {recordLabel(c, r)} » <span className="text-xs text-ardoise/60">supprimé le {new Date(r.deletedAt!).toLocaleString("fr-FR")}</span></span>
            <button onClick={() => apply((w, ctx) => restoreRecord(w, c, r.id, ctx))} className="rounded-lg border border-beige px-2 py-1 text-xs">Restaurer</button>
            <button onClick={() => { if (confirm("Supprimer définitivement ? Cette action ne peut pas être annulée (la trace reste dans le journal).")) apply((w, ctx) => purgeRecord(w, c, r.id, ctx)); }} className="rounded-lg border border-red-200 px-2 py-1 text-xs text-red-800">Supprimer définitivement</button>
          </li>))}
        </ul>
      )}
    </section>
  );
}

function Settings() {
  const { ws, apply } = useWorkspace();
  return (
    <section className={box} aria-label="Notifications">
      <h2 className="text-xl font-semibold">Alertes et rappels</h2>
      <p className="mt-1 text-ardoise/80">Choisissez les alertes affichées et leur priorité. Elles apparaissent dans l’application ; les notifications par courriel ou sur téléphone nécessitent un compte (en attente de configuration externe).</p>
      <label className="mt-2 block">Anticipation des rappels : <input type="number" min={1} max={60} value={ws.settings.reminderDays} onChange={(e) => apply((w) => ({ ...w, settings: { ...w.settings, reminderDays: Math.min(60, Math.max(1, Number(e.target.value) || 7)) } }))} className="w-20 rounded-lg border border-beige px-2 py-1" /> jours</label>
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
        {(Object.keys(ALERT_LABELS) as AlertKind[]).map((k) => {
          const s = ws.settings.alerts[k] ?? { enabled: true, priority: "normale" as const };
          return (
            <li key={k} className="flex items-center gap-2">
              <input type="checkbox" id={`al-${k}`} checked={s.enabled} onChange={(e) => apply((w) => ({ ...w, settings: { ...w.settings, alerts: { ...w.settings.alerts, [k]: { ...s, enabled: e.target.checked } } } }))} />
              <label htmlFor={`al-${k}`} className="flex-1">{ALERT_LABELS[k]}</label>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-ardoise/60">Alertes météo : seuils réglables dans <Link href="/en-direct" className="underline">En direct</Link> ; source Open-Meteo.</p>
    </section>
  );
}

function Offline() {
  const [state, setState] = useState<string | null>(null);
  const prepare = async () => {
    setState("Préparation…");
    let ok = 0;
    const assets = new Set<string>();
    for (const m of MODULES) {
      try {
        const r = await fetch(withBase(m.href), { headers: { accept: "text/html" } });
        if (!r.ok) continue;
        ok++;
        // Scripts et feuilles de style de la page, pour qu'elle fonctionne aussi sans réseau.
        for (const [, src] of (await r.text()).matchAll(/(?:src|href)="([^"]*\/_next\/static\/[^"]+)"/g)) assets.add(src);
      } catch { /* hors ligne */ }
    }
    await Promise.all([...assets].map((a) => fetch(a).catch(() => undefined)));
    setState(`${ok}/${MODULES.length} pages et ${assets.size} ressources mises en cache pour un usage hors connexion${"serviceWorker" in navigator && navigator.serviceWorker.controller ? "" : " (service hors ligne non actif sur ce navigateur : rechargez la page puis recommencez)"}.`);
  };
  return (
    <section className={box} aria-label="Hors connexion">
      <h2 className="text-xl font-semibold">Travailler hors connexion</h2>
      <p className="mt-1 text-ardoise/80">Toutes vos saisies sont enregistrées sur l’appareil, connexion ou pas. Pour ouvrir l’espace sans réseau, visitez-le une fois connecté ou préparez-le ici. Installez AgriTerre sur l’écran d’accueil (menu du navigateur) pour un accès rapide. Sans réseau, la carte n’affiche pas le fond OpenStreetMap et la météo n’est pas disponible.</p>
      <button onClick={prepare} className={`${btn} mt-2`}>Préparer l’usage hors connexion</button>
      {state && <p className="mt-2" role="status">{state}</p>}
    </section>
  );
}

function Storage() {
  const { ws, replace } = useWorkspace();
  const [files, setFiles] = useState<{ n: number; size: number } | null>(null);
  const kb = Math.round(storageUsage() / 1024);
  return (
    <section className={box} aria-label="Stockage et suppression">
      <h2 className="text-xl font-semibold">Stockage, confidentialité et suppression</h2>
      <p className="mt-1">Données : environ {kb.toLocaleString("fr-FR")} Ko sur cet appareil. <button className="underline" onClick={async () => { const f = await listFiles(); setFiles({ n: f.length, size: f.reduce((s, x) => s + x.size, 0) }); }}>Mesurer les fichiers joints</button>{files && ` — ${files.n} fichier(s), ${(files.size / 1048576).toFixed(1)} Mo`}</p>
      <ul className="mt-2 list-disc pl-5 text-ardoise/80">
        <li>Aucun partage automatique, aucune publication de parcelle, aucune donnée envoyée à un tiers sans action de votre part.</li>
        <li>Les assistants IA ne lisent que les catégories que vous autorisez ; vos données ne servent pas à entraîner de modèle.</li>
        <li>La météo reçoit seulement un point arrondi à ~1 km.</li>
      </ul>
      <div className="mt-3 flex flex-wrap gap-2">
        {ws.demo && <button onClick={() => replace(null)} className={`${btn} border-terre text-terre`}>Quitter la démonstration (effacer les données fictives)</button>}
        <button onClick={async () => {
          if (!confirm("Effacer toutes les données d’exploitation et les fichiers de cet appareil ? Exportez d’abord une sauvegarde : cette action est définitive.")) return;
          for (const f of await listFiles()) await deleteFile(f.id);
          replace(null);
        }} className={`${btn} border-red-200 text-red-800`}>Effacer toutes mes données de cet appareil</button>
      </div>
    </section>
  );
}

export function DataPage() {
  const { exists } = useWorkspace();
  return (
    <>
      <ModuleHeader title="Données, import, export" intro="Vos données vous appartiennent : sauvegarde, synchronisation entre appareils, formats ouverts, journal, corbeille et suppression."
        help={<p>Formats documentés : JSON « agriterre-exploitation » v1 (tout l’espace), CSV par type de données, GeoJSON pour les parcelles. Détails dans la documentation INTEGRATIONS.md du dépôt.</p>} />
      <div className="space-y-6">
        <Backup />
        {exists && <><CsvIO /><Settings /><Journal /><Trash /></>}
        <Offline />
        {exists && <Storage />}
        {!exists && <p className="text-sm">Pas encore d’espace ? <Link href="/pro" className="text-agri underline">Créer mon espace</Link></p>}
      </div>
    </>
  );
}

export type { Workspace };
export { emptyWorkspace };
