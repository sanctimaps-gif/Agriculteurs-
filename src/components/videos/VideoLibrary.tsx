"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useLocal } from "@/lib/local-store";
import { VIDEO_CATEGORIES, embedUrl, type Video } from "@/lib/videos/catalog";

interface Playlist { id: string; name: string; videoIds: string[] }

function Player({ v, onPlay }: { v: Video; onPlay: () => void }) {
  const [on, setOn] = useState(false);
  const src = embedUrl(v.sourceUrl);
  if (!src) return <a href={v.sourceUrl} target="_blank" rel="noopener noreferrer" onClick={onPlay} className="inline-block rounded-full bg-foret px-4 py-2 text-sm font-semibold text-white">Voir sur le site d&apos;origine</a>;
  if (!on) return (
    <button type="button" onClick={() => { setOn(true); onPlay(); }} className="flex aspect-video w-full items-center justify-center rounded-xl bg-ardoise/90 text-sm font-semibold text-white">
      ▶ Lire la vidéo (charge le lecteur de {new URL(src).hostname.replace("www.", "")})
    </button>
  );
  return <iframe src={src} title={v.titre} className="aspect-video w-full rounded-xl" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" />;
}

export function VideoLibrary({ videos }: { videos: Video[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [favs, setFavs] = useLocal<string[]>("agriterre:videos-favoris", []);
  const [history, setHistory] = useLocal<{ id: string; at: string }[]>("agriterre:videos-historique", []);
  const [playlists, setPlaylists] = useLocal<Playlist[]>("agriterre:videos-playlists", []);
  const [newPl, setNewPl] = useState("");
  const list = videos.filter((v) => (!cat || v.categorie === cat) && (!onlyFav || favs.includes(v.id)) && (!q || [v.titre, v.description, v.createur, ...v.themes].join(" ").toLowerCase().includes(q.toLowerCase())));
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";
  const played = (id: string) => setHistory([{ id, at: new Date().toISOString() }, ...history.filter((h) => h.id !== id)].slice(0, 50));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="search">
        <input aria-label="Rechercher une vidéo" placeholder="Rechercher…" className={`${sel} flex-1`} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Catégorie" className={sel} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Toutes catégories</option>{VIDEO_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} /> Favoris</label>
      </div>
      {list.length === 0 && <p className="text-sm">Aucune vidéo ne correspond à ces critères.</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {list.map((v) => (
          <li key={v.id} id={v.id} className="rounded-2xl border border-beige bg-white p-4">
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <p className="text-xs text-ardoise/70">{v.categorie} · {v.territoire} · {v.dureeMinutes} min · {v.langue}{v.sousTitres.length ? ` · sous-titres ${v.sousTitres.join(", ")}` : ""}</p>
                <h2 className="text-lg font-semibold">{v.titre}</h2>
                <p className="text-xs">{v.createur}{v.organisme ? ` (${v.organisme})` : ""} · {new Date(v.date).toLocaleDateString("fr-FR")}</p>
              </div>
              <button type="button" aria-pressed={favs.includes(v.id)} aria-label="Favori" onClick={() => setFavs(favs.includes(v.id) ? favs.filter((x) => x !== v.id) : [...favs, v.id])}><Star size={18} className={favs.includes(v.id) ? "fill-current text-terre" : "text-ardoise/50"} /></button>
            </div>
            <p className="mt-2 text-sm">{v.description}</p>
            <div className="mt-3">{open === v.id ? <Player v={v} onPlay={() => played(v.id)} /> : <button type="button" onClick={() => setOpen(v.id)} className="text-sm font-semibold text-agri underline">Ouvrir la fiche et le lecteur</button>}</div>
            {open === v.id && (
              <div className="mt-3 space-y-2 text-sm">
                {v.chapitres.length > 0 && <div><h3 className="font-semibold">Chapitres</h3><ul>{v.chapitres.map((c) => <li key={c.debutSecondes}>{Math.floor(c.debutSecondes / 60)}:{String(c.debutSecondes % 60).padStart(2, "0")} — {c.titre}</li>)}</ul></div>}
                {v.resume && <div><h3 className="font-semibold">Résumé (rédigé par AgriTerre)</h3><p>{v.resume}</p></div>}
                {v.documents.length > 0 && <div><h3 className="font-semibold">Documents associés</h3><ul>{v.documents.map((d) => <li key={d.url}><a className="underline" href={d.url} target="_blank" rel="noopener noreferrer">{d.titre}</a></li>)}</ul></div>}
                {playlists.length > 0 && <label className="block">Ajouter à une liste : <select className={sel} value="" onChange={(e) => setPlaylists(playlists.map((p) => p.id === e.target.value && !p.videoIds.includes(v.id) ? { ...p, videoIds: [...p.videoIds, v.id] } : p))}><option value="">—</option>{playlists.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
                <p className="text-xs text-ardoise/70">Source : <a className="underline" href={v.sourceUrl} target="_blank" rel="noopener noreferrer">{new URL(v.sourceUrl).hostname}</a> · {v.licence} · disponibilité vérifiée le {new Date(v.verifieLe).toLocaleDateString("fr-FR")}</p>
              </div>
            )}
          </li>
        ))}
      </ul>
      <section className="rounded-2xl border border-beige bg-white p-4 text-sm">
        <h2 className="text-lg font-semibold">Mes listes de lecture (sur cet appareil)</h2>
        <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (newPl.trim()) { setPlaylists([...playlists, { id: crypto.randomUUID(), name: newPl.trim().slice(0, 80), videoIds: [] }]); setNewPl(""); } }}>
          <input aria-label="Nom de la liste" className={sel} value={newPl} onChange={(e) => setNewPl(e.target.value)} placeholder="Nouvelle liste" />
          <button className="rounded-full bg-agri px-3 py-1 font-semibold text-white">Créer</button>
        </form>
        <ul className="mt-2 space-y-1">{playlists.map((p) => (
          <li key={p.id}><strong>{p.name}</strong> : {p.videoIds.map((id) => videos.find((v) => v.id === id)?.titre).filter(Boolean).join(" · ") || "vide"} <button type="button" className="text-xs text-red-800 underline" onClick={() => setPlaylists(playlists.filter((x) => x.id !== p.id))}>supprimer</button></li>
        ))}</ul>
        {history.length > 0 && <p className="mt-3">Vues récemment : {history.slice(0, 5).map((h) => videos.find((v) => v.id === h.id)?.titre).filter(Boolean).join(" · ")} <button type="button" className="text-xs text-red-800 underline" onClick={() => setHistory([])}>effacer l&apos;historique</button></p>}
      </section>
    </div>
  );
}
