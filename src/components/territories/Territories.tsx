"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useState } from "react";
import { REGIONS } from "@/content/articles/france";
import { PLACE_TYPES, type Place, type PlaceType } from "@/lib/places/places";

const TerritoriesMap = dynamic(() => import("./TerritoriesMap"), { ssr: false, loading: () => <p className="py-24 text-center">Chargement de la carte…</p> });

export function Territories({ places }: { places: Place[] }) {
  const [q, setQ] = useState("");
  const [type, setType] = useState<PlaceType | "">("");
  const [region, setRegion] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const onSelect = useCallback((id: string) => setSelected(id), []);
  const types = (Object.keys(PLACE_TYPES) as PlaceType[]).filter((t) => places.some((p) => p.type === t));
  const list = places.filter((p) => (!type || p.type === type) && (!region || p.region === region) && (!q || [p.name, p.commune, ...p.productions, ...p.activities].join(" ").toLowerCase().includes(q.toLowerCase())));
  const reg = REGIONS.find((r) => r.slug === region);
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";
  const current = places.find((p) => p.id === selected);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="search">
        <input aria-label="Rechercher un lieu" placeholder="Nom, commune, production…" className={`${sel} flex-1`} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Type de lieu" className={sel} value={type} onChange={(e) => setType(e.target.value as PlaceType | "")}><option value="">Tous les types</option>{types.map((t) => <option key={t} value={t}>{PLACE_TYPES[t]}</option>)}</select>
        <select aria-label="Région" className={sel} value={region} onChange={(e) => setRegion(e.target.value)}><option value="">Toutes les régions</option>{REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select>
      </div>
      {reg && (
        <div className="rounded-2xl border border-beige bg-vert-clair/50 p-4 text-sm">
          <h2 className="text-lg font-semibold">{reg.name}</h2>
          <p className="mt-1">{reg.productions}</p>
          <p className="mt-1"><Link className="underline" href={`/france#region-${reg.slug}`}>Fiche région</Link> · Indicateurs : les séries connectées (Banque mondiale) sont nationales — <Link className="underline" href="/observatoire">voir l&apos;Observatoire</Link>. Les données régionales (Agreste) ne sont pas encore connectées.</p>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <TerritoriesMap places={list} selected={selected} onSelect={onSelect} />
        <div className="max-h-[60vh] overflow-auto rounded-2xl border border-beige bg-white p-3">
          {current && (
            <article className="mb-3 rounded-xl bg-vert-clair p-3 text-sm" aria-live="polite">
              <p className="text-xs">{PLACE_TYPES[current.type]} · {current.commune}{current.approximate ? " (position approximative)" : ""}</p>
              <h2 className="font-semibold text-foret">{current.name}</h2>
              {current.presentation && <p className="mt-1">{current.presentation}</p>}
              {current.productions.length > 0 && <p className="mt-1">Productions : {current.productions.join(", ")}</p>}
              {current.hours && <p className="mt-1">Horaires : {current.hours}</p>}
              {current.website && <p className="mt-1"><a className="underline" href={current.website} target="_blank" rel="noopener noreferrer">Site internet</a></p>}
              {current.href && <p className="mt-1"><Link className="underline" href={current.href}>Fiche AgriTerre</Link></p>}
              <p className="mt-1 text-xs text-ardoise/70">Source : {current.source.startsWith("https://") ? <a className="underline" href={current.source} target="_blank" rel="noopener noreferrer">{new URL(current.source).hostname}</a> : current.source}{current.verifiedAt ? ` · vérifié le ${new Date(current.verifiedAt).toLocaleDateString("fr-FR")}` : ""}</p>
            </article>
          )}
          <p className="text-xs text-ardoise/70">{list.length} lieu(x)</p>
          <ul className="mt-1 divide-y divide-beige text-sm">
            {list.map((p) => <li key={p.id}><button type="button" onClick={() => setSelected(p.id)} className={`w-full py-1.5 text-left hover:underline ${p.id === selected ? "font-semibold" : ""}`}>{p.name}<span className="block text-xs text-ardoise/70">{PLACE_TYPES[p.type]} · {p.commune}</span></button></li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
