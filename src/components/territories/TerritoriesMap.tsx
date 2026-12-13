"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { PLACE_TYPES, type Place, type PlaceType } from "@/lib/places/places";
import { withBase } from "@/lib/runtime";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Carte Leaflet/OSM des lieux ; les marqueurs suivent les filtres de la liste. */
export default function TerritoriesMap({ places, selected, onSelect }: { places: Place[]; selected: string | null; onSelect: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const layerRef = useRef<import("leaflet").LayerGroup | null>(null);
  const markers = useRef(new Map<string, import("leaflet").CircleMarker>());
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      mapRef.current = L.map(ref.current, { scrollWheelZoom: false }).setView([46.6, 2.4], 5);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>' }).addTo(mapRef.current);
      layerRef.current = L.layerGroup().addTo(mapRef.current);
      setReady(true);
    })().catch(() => !cancelled && setError("La carte n'a pas pu être initialisée."));
    return () => { cancelled = true; mapRef.current?.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    (async () => {
      const L = (await import("leaflet")).default;
      layerRef.current!.clearLayers();
      markers.current.clear();
      for (const p of places) {
        const m = L.circleMarker([p.lat, p.lon], { radius: 7, color: "#fff", weight: 2, fillColor: p.type === "organisme" ? "#795B40" : "#47784D", fillOpacity: 1 })
          .bindPopup(`<strong>${esc(p.name)}</strong><br>${esc(PLACE_TYPES[p.type as PlaceType])} · ${esc(p.commune)}${p.approximate ? " (position approximative)" : ""}${p.href ? `<br><a href="${withBase(p.href.replace("#", "/#"))}">En savoir plus</a>` : ""}`)
          .on("click", () => onSelect(p.id));
        m.addTo(layerRef.current!);
        markers.current.set(p.id, m);
      }
    })();
  }, [places, ready, onSelect]);

  useEffect(() => {
    if (!selected || !mapRef.current) return;
    const m = markers.current.get(selected);
    if (m) { mapRef.current.setView(m.getLatLng(), Math.max(mapRef.current.getZoom(), 9)); m.openPopup(); }
  }, [selected]);

  return (
    <div>
      <div ref={ref} className="h-[60vh] min-h-80 w-full rounded-2xl border border-beige" role="application" aria-label="Carte des lieux agricoles" />
      {error && <p className="mt-2 text-sm text-terre" role="alert">{error}</p>}
    </div>
  );
}
