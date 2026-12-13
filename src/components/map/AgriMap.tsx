"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import { REGIONS } from "@/content/articles/france";
import { INSTITUTION_SITES } from "@/content/data/sites";
import { withBase } from "@/lib/runtime";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Carte Leaflet / OpenStreetMap : régions agricoles et sièges d'institutions. */
export default function AgriMap() {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let map: import("leaflet").Map | null = null;
    let cancelled = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;
      map = L.map(ref.current, { scrollWheelZoom: false }).setView([46.6, 2.4], 5);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">contributeurs OpenStreetMap</a>',
      }).addTo(map);

      const regionsLayer = L.layerGroup().addTo(map);
      try {
        const res = await fetch(withBase("/data/regions-france.geojson"));
        const geo = await res.json();
        L.geoJSON(geo, {
          style: () => ({ color: "#294B35", weight: 1.5, fillColor: "#47784D", fillOpacity: 0.12 }),
          onEachFeature: (f, layer) => {
            const nom: string = f.properties?.nom ?? "";
            const r = REGIONS.find((x) => norm(x.name) === norm(nom));
            layer.bindPopup(
              `<strong>${esc(nom)}</strong>${r ? `<p style="margin:.4em 0">${esc(r.productions)}</p><a href="${withBase(`/france/#region-${r.slug}`)}">Voir la fiche région</a>` : ""}`,
              { maxWidth: 280 },
            );
            layer.on("mouseover", () => (layer as import("leaflet").Path).setStyle({ fillOpacity: 0.3 }));
            layer.on("mouseout", () => (layer as import("leaflet").Path).setStyle({ fillOpacity: 0.12 }));
          },
        }).addTo(regionsLayer);
      } catch {
        if (!cancelled) setError("Le contour des régions n'a pas pu être chargé.");
      }

      const sites = L.layerGroup();
      INSTITUTION_SITES.forEach((s) =>
        L.circleMarker([s.lat, s.lon], { radius: 7, color: "#fff", weight: 2, fillColor: "#795B40", fillOpacity: 1 })
          .bindPopup(`<strong>${esc(s.name)}</strong><br>${esc(s.commune)} (position approximative)<br><a href="${withBase(s.href.replace("#", "/#"))}">En savoir plus</a>`)
          .addTo(sites),
      );
      sites.addTo(map);
      L.control.layers(undefined, { "Régions agricoles": regionsLayer, "Sièges d'institutions": sites }, { collapsed: false }).addTo(map);
    })().catch(() => !cancelled && setError("La carte n'a pas pu être initialisée."));
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <div>
      <div ref={ref} className="h-[70vh] min-h-96 w-full rounded-2xl border border-beige" role="application" aria-label="Carte agricole interactive de la France" />
      {error && <p className="mt-2 text-sm text-terre" role="alert">{error}</p>}
    </div>
  );
}
