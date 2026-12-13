"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, PenLine, Upload } from "lucide-react";
import { collection, recordLabel, type BaseRecord, type CollectionId } from "@/lib/pro/model";
import { createRecord, list, updateRecord } from "@/lib/pro/store";
import { currentCampaign, harvestYield, plotHistory, polygonAreaHa, round, type LngLat } from "@/lib/pro/calc";
import { importGeoJson, plotsToGeoJson } from "@/lib/pro/io";
import { download } from "@/lib/pro/files";
import { today, useWorkspace } from "@/lib/pro/use-workspace";
import { EntityManager, NatureBadge, cell } from "./EntityManager";
import { RecordForm } from "./RecordForm";
import { SERIES } from "./PlotMap";

const PlotMap = dynamic(() => import("./PlotMap"), { ssr: false, loading: () => <p className="py-24 text-center">Chargement de la carte…</p> });

function Related({ c, items }: { c: CollectionId; items: BaseRecord[] }) {
  if (!items.length) return <p className="text-sm text-ardoise/60">Aucun(e) {collection(c).singular} enregistré(e).</p>;
  return <ul className="space-y-1 text-sm">{items.slice(0, 8).map((r) => <li key={r.id}>{recordLabel(c, r)}</li>)}{items.length > 8 && <li className="text-ardoise/60">… et {items.length - 8} autre(s)</li>}</ul>;
}

export function Plots() {
  const { ws, apply } = useWorkspace();
  const [selected, setSelected] = useState<string | null>(null);
  const [drawing, setDrawing] = useState<null | "new" | string>(null);
  const [pending, setPending] = useState<LngLat[][] | null>(null);
  const [colorBy, setColorBy] = useState<"culture" | "etat" | "site">("culture");
  const [campaignId, setCampaignId] = useState<string>("");
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id) setSelected(id);
  }, []);
  const plots = list(ws, "plots");
  const camp = campaignId || currentCampaign(ws, today())?.id || list(ws, "campaigns").at(-1)?.id || "";
  const cropOf = useCallback((p: BaseRecord) => list(ws, "crops").find((c) => c.plotId === p.id && c.campaignId === camp), [ws, camp]);
  const colorKey = useCallback((p: BaseRecord) => {
    if (colorBy === "site") return recordLabel("sites", ws.data.sites.find((s) => s.id === p.siteId)) || "Sans site";
    const c = cropOf(p);
    if (colorBy === "etat") return c ? ({ prevue: "Prévue", en_place: "En place", recoltee: "Récoltée", abandonnee: "Abandonnée" } as Record<string, string>)[String(c.status)] ?? "État non renseigné" : "Aucune culture";
    return c ? String(c.species) : "Aucune culture";
  }, [colorBy, cropOf, ws.data.sites]);
  const colors = useMemo(() => {
    const keys = [...new Set(plots.map(colorKey))].filter((k) => k !== "Aucune culture").sort();
    return new Map(keys.slice(0, 8).map((k, i) => [k, SERIES[i]]));
  }, [plots, colorKey]);
  const sel = plots.find((p) => p.id === selected);

  const onDrawn = (rings: LngLat[][]) => {
    const area = round(polygonAreaHa(rings), 4);
    if (drawing && drawing !== "new") {
      const id = drawing;
      setMsg(apply((w, ctx) => updateRecord(w, "plots", id, { geometry: rings, areaHa: area }, ctx)) ?? `Contour enregistré : ${area} ha (surface recalculée, ancienne valeur conservée dans l'historique).`);
      setDrawing(null);
    } else {
      setPending(rings);
      setDrawing(null);
    }
  };

  const importFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const raw = JSON.parse(await f.text());
      let report: ReturnType<typeof importGeoJson> | undefined;
      const err = apply((w, ctx) => { report = importGeoJson(w, raw, "nom", ctx); return report.workspace; });
      setMsg(err ?? `${report!.imported} parcelle(s) importée(s).${report!.errors.length ? ` ${report!.errors.length} élément(s) ignoré(s) : ${report!.errors.map((e) => e.message).join(" ; ")}` : ""}`);
    } catch {
      setMsg("Fichier illisible : un GeoJSON (WGS84) est attendu. Les shapefiles doivent d'abord être convertis (par exemple avec QGIS).");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">Couleurs
          <select value={colorBy} onChange={(e) => setColorBy(e.target.value as typeof colorBy)} className="ml-2 rounded-xl border border-beige px-3 py-2">
            <option value="culture">par culture</option><option value="etat">par état de la culture</option><option value="site">par site</option>
          </select>
        </label>
        <label className="text-sm">Campagne
          <select value={camp} onChange={(e) => setCampaignId(e.target.value)} className="ml-2 rounded-xl border border-beige px-3 py-2">
            {list(ws, "campaigns").map((c) => <option key={c.id} value={c.id}>{String(c.name)}</option>)}
          </select>
        </label>
        <div className="ml-auto flex flex-wrap gap-2">
          <button onClick={() => { setDrawing("new"); setMsg(null); }} className="inline-flex items-center gap-2 rounded-xl bg-foret px-4 py-2.5 text-white"><PenLine className="h-4 w-4" aria-hidden /> Dessiner une parcelle</button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-beige px-3 py-2.5 text-sm"><Upload className="h-4 w-4" aria-hidden /> Importer GeoJSON<input type="file" accept=".geojson,.json,application/geo+json" className="sr-only" onChange={(e) => importFile(e.target.files?.[0])} /></label>
          <button onClick={() => download("parcelles.geojson", JSON.stringify(plotsToGeoJson(ws)), "application/geo+json")} disabled={!plots.some((p) => p.geometry)} className="inline-flex items-center gap-2 rounded-xl border border-beige px-3 py-2.5 text-sm disabled:opacity-50"><Download className="h-4 w-4" aria-hidden /> GeoJSON</button>
        </div>
      </div>
      {msg && <p className="rounded-xl bg-vert-clair p-3 text-sm" role="status">{msg}</p>}
      <PlotMap plots={plots} colorKey={colorKey} colors={colors} selected={selected} onSelect={setSelected} drawing={!!drawing} onDrawn={onDrawn} onCancelDraw={() => setDrawing(null)} />
      {colors.size > 0 && (
        <ul className="flex flex-wrap gap-3 text-sm" aria-label="Légende">
          {[...colors].map(([k, c]) => <li key={k} className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: c }} aria-hidden />{k}</li>)}
          {plots.some((p) => !colors.has(colorKey(p))) && <li className="flex items-center gap-1"><span className="inline-block h-3 w-3 rounded-sm bg-[#8a8f8a]" aria-hidden />Autres / aucune culture</li>}
        </ul>
      )}
      {pending && (
        <div className="rounded-2xl border border-agri bg-white p-4">
          <h2 className="mb-3 font-semibold">Nouvelle parcelle dessinée</h2>
          <RecordForm ws={ws} collection="plots" initial={{ areaHa: round(polygonAreaHa(pending), 4) }} onCancel={() => setPending(null)}
            onSubmit={(fields) => {
              let id = "";
              const err = apply((w, ctx) => { const [n, r] = createRecord(w, "plots", { ...fields, geometry: pending }, ctx); id = r.id; return n; });
              if (!err) { setPending(null); setSelected(id); setMsg("Parcelle créée."); }
              return err;
            }} />
        </div>
      )}
      {sel && (
        <article className="rounded-2xl border border-beige bg-white p-5" aria-label={`Fiche de la parcelle ${sel.name}`}>
          <div className="flex flex-wrap items-start gap-2">
            <h2 className="mr-auto text-2xl font-semibold">{String(sel.name)}</h2>
            <button onClick={() => setDrawing(sel.id)} className="rounded-xl border border-beige px-3 py-2 text-sm">{sel.geometry ? "Redessiner le contour" : "Dessiner le contour"}</button>
            <button onClick={() => setSelected(null)} className="rounded-xl border border-beige px-3 py-2 text-sm">Fermer la fiche</button>
          </div>
          <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-3">
            {collection("plots").fields.filter((f) => !["name", "geometry", "photos", "notes"].includes(f.key) && sel[f.key] !== undefined).map((f) => (
              <div key={f.key}><dt className="text-ardoise/60">{f.label}</dt><dd>{cell(ws, "plots", f, sel)}</dd></div>
            ))}
            <div><dt className="text-ardoise/60">Culture ({recordLabel("campaigns", ws.data.campaigns.find((c) => c.id === camp))})</dt><dd>{cropOf(sel) ? recordLabel("crops", cropOf(sel)) : "aucune"}</dd></div>
          </dl>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <section><h3 className="mb-2 font-semibold">Historique cultural</h3>
              {plotHistory(ws, sel.id).length ? (
                <ol className="space-y-1 text-sm">{plotHistory(ws, sel.id).map(({ crop, campaign }) => <li key={crop.id}><strong>{String(campaign?.name ?? "campagne ?")}</strong> : {recordLabel("crops", crop)} <span className="text-ardoise/60">({String(crop.status ?? "état non renseigné")})</span></li>)}</ol>
              ) : <p className="text-sm text-ardoise/60">Aucune culture enregistrée sur cette parcelle.</p>}
            </section>
            <section><h3 className="mb-2 font-semibold">Interventions</h3><Related c="activities" items={list(ws, "activities").filter((a) => a.plotId === sel.id).sort((a, b) => String(b.date).localeCompare(String(a.date)))} /></section>
            <section><h3 className="mb-2 font-semibold">Observations</h3><Related c="observations" items={list(ws, "observations").filter((a) => a.plotId === sel.id)} /></section>
            <section><h3 className="mb-2 font-semibold">Récoltes et rendements</h3>
              {list(ws, "harvests").filter((h) => h.plotId === sel.id).map((h) => { const y = harvestYield(ws, h); return <p key={h.id} className="text-sm">{recordLabel("harvests", h)} — {y.yieldPerHa !== undefined ? `${y.yieldPerHa} ${y.unit}` : y.missing} <NatureBadge value={h.nature} /></p>; })}
              {!list(ws, "harvests").some((h) => h.plotId === sel.id) && <p className="text-sm text-ardoise/60">Aucune récolte enregistrée.</p>}
            </section>
            <section><h3 className="mb-2 font-semibold">Analyses de sol</h3><Related c="soilAnalyses" items={list(ws, "soilAnalyses").filter((a) => a.plotId === sel.id)} /></section>
            <section><h3 className="mb-2 font-semibold">Documents</h3><Related c="documents" items={list(ws, "documents").filter((a) => a.plotId === sel.id)} /></section>
          </div>
        </article>
      )}
      <EntityManager collection="plots" title="Toutes les parcelles" columns={["kind", "areaHa", "siteId"]} filters={["kind", "siteId"]} sort={(a, b) => String(a.name).localeCompare(String(b.name))}
        extraActions={(r) => <button onClick={() => { setSelected(r.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="rounded-lg px-2 py-1 text-sm text-agri underline">Fiche</button>} />
    </div>
  );
}
