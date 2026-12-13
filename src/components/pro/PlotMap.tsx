"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { BaseRecord } from "@/lib/pro/model";
import { polygonAreaHa, round, type LngLat } from "@/lib/pro/calc";

export const SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"];
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

interface Props {
  plots: BaseRecord[];
  /** Libellé de couleur par parcelle (culture, statut…) */
  colorKey: (p: BaseRecord) => string;
  colors: Map<string, string>;
  selected: string | null;
  onSelect: (id: string) => void;
  drawing: boolean;
  onDrawn: (rings: LngLat[][]) => void;
  onCancelDraw: () => void;
}

/**
 * Carte des parcelles (Leaflet + OpenStreetMap). Dessin : un clic par sommet, puis « Terminer ».
 * Les contours sont indicatifs et n'ont aucune valeur juridique.
 */
export default function PlotMap({ plots, colorKey, colors, selected, onSelect, drawing, onDrawn, onCancelDraw }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layer = useRef<import("leaflet").FeatureGroup | null>(null);
  const draft = useRef<import("leaflet").LayerGroup | null>(null);
  const polys = useRef(new Map<string, import("leaflet").Polygon>());
  const [pts, setPts] = useState<LngLat[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const drawingRef = useRef(drawing);
  useEffect(() => { drawingRef.current = drawing; }, [drawing]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      const m = L.map(ref.current, { scrollWheelZoom: false, doubleClickZoom: false }).setView([46.6, 2.4], 6);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>' }).addTo(m);
      layer.current = L.featureGroup().addTo(m);
      draft.current = L.layerGroup().addTo(m);
      m.on("click", (e: import("leaflet").LeafletMouseEvent) => {
        if (drawingRef.current) setPts((p) => [...p, [round(e.latlng.lng, 7), round(e.latlng.lat, 7)]]);
      });
      mapRef.current = m;
      setReady(true);
    })().catch(() => !cancelled && setError("La carte n'a pas pu être initialisée (connexion nécessaire pour le fond de carte)."));
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const L = (await import("leaflet")).default;
      layer.current!.clearLayers();
      polys.current.clear();
      for (const p of plots) {
        if (!Array.isArray(p.geometry)) continue;
        const k = colorKey(p);
        const color = colors.get(k) ?? "#8a8f8a";
        const poly = L.polygon((p.geometry as LngLat[][]).map((r) => r.map(([x, y]) => [y, x] as [number, number])), { color: "#ffffff", weight: 2, fillColor: color, fillOpacity: 0.6 })
          .bindTooltip(`${esc(String(p.name))} — ${esc(k)}${p.areaHa ? ` · ${p.areaHa} ha` : ""}`)
          .on("click", () => !drawingRef.current && onSelect(p.id));
        poly.addTo(layer.current!);
        polys.current.set(p.id, poly);
      }
      if (polys.current.size && mapRef.current) mapRef.current.fitBounds(layer.current!.getBounds(), { padding: [20, 20], maxZoom: 16 });
    })();
  }, [plots, ready, colorKey, colors, onSelect]);

  useEffect(() => {
    for (const [id, poly] of polys.current) poly.setStyle({ weight: id === selected ? 4 : 2, color: id === selected ? "#294B35" : "#ffffff" });
  }, [selected, plots]);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const L = (await import("leaflet")).default;
      draft.current!.clearLayers();
      if (!pts.length || !drawing) return;
      const ll = pts.map(([x, y]) => [y, x] as [number, number]);
      L.polyline(pts.length > 2 ? [...ll, ll[0]] : ll, { color: "#294B35", dashArray: "4 4" }).addTo(draft.current!);
      for (const p of ll) L.circleMarker(p, { radius: 5, color: "#294B35", fillColor: "#fff", fillOpacity: 1 }).addTo(draft.current!);
    })();
  }, [pts, ready, drawing]);

  const area = pts.length > 2 ? polygonAreaHa([[...pts, pts[0]]]) : 0;
  return (
    <div>
      {drawing && (
        <div className="mb-2 flex flex-wrap items-center gap-2 rounded-xl bg-vert-clair p-2 text-sm" role="status">
          <span className="mr-auto">Cliquez sur la carte pour placer les sommets ({pts.length} point(s){area ? `, ${round(area, 2)} ha` : ""}).</span>
          <button onClick={() => setPts((p) => p.slice(0, -1))} disabled={!pts.length} className="rounded-lg border border-beige bg-white px-3 py-2 disabled:opacity-50">Annuler le dernier point</button>
          <button onClick={() => { onDrawn([[...pts, pts[0]]]); setPts([]); }} disabled={pts.length < 3} className="rounded-lg bg-foret px-3 py-2 text-white disabled:opacity-50">Terminer le contour</button>
          <button onClick={() => { setPts([]); onCancelDraw(); }} className="rounded-lg border border-beige bg-white px-3 py-2">Annuler</button>
        </div>
      )}
      <div ref={ref} className={`h-[55vh] min-h-72 w-full rounded-2xl border ${drawing ? "cursor-crosshair border-agri" : "border-beige"}`} role="application" aria-label="Carte des parcelles" />
      {error && <p className="mt-2 text-sm text-terre" role="alert">{error}</p>}
      <p className="mt-1 text-xs text-ardoise/70">Fond © contributeurs OpenStreetMap. Contours dessinés ou importés par vous : indicatifs, sans valeur cadastrale ni juridique. Surfaces calculées sur l’ellipsoïde WGS84 (approximation sphérique).</p>
    </div>
  );
}
