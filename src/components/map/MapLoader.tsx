"use client";
import dynamic from "next/dynamic";

const AgriMap = dynamic(() => import("./AgriMap"), { ssr: false, loading: () => <p className="py-24 text-center">Chargement de la carte…</p> });

export function MapLoader() {
  return <AgriMap />;
}
