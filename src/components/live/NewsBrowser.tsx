"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useLocal } from "@/lib/local-store";
import type { NewsItem } from "@/lib/news/rss";

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "date non fournie");

/** Actualités filtrables (catégorie, territoire, recherche) avec favoris locaux. Aucun article n'est reproduit. */
export function NewsBrowser({ items, fetchedAt }: { items: NewsItem[]; fetchedAt: string }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [terr, setTerr] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [favs, setFavs] = useLocal<string[]>("agriterre:actus-favoris", []);
  const cats = [...new Set(items.map((i) => i.category))].sort();
  const terrs = [...new Set(items.map((i) => i.territory))].sort();
  const list = items.filter((i) => (!cat || i.category === cat) && (!terr || i.territory === terr) && (!onlyFav || favs.includes(i.link)) && (!q || (i.title + " " + i.excerpt).toLowerCase().includes(q.toLowerCase())));
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search">
        <input aria-label="Rechercher dans les actualités" className={`${sel} flex-1`} placeholder="Rechercher…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Catégorie" className={sel} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">Toutes catégories</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        <select aria-label="Territoire" className={sel} value={terr} onChange={(e) => setTerr(e.target.value)}><option value="">Tous territoires</option>{terrs.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} /> Favoris</label>
      </div>
      <p className="mt-2 text-xs text-ardoise/70">{list.length} titre(s) · flux lus le {new Date(fetchedAt).toLocaleString("fr-FR")} · statut : non vérifié par AgriTerre (titre et extrait fournis par la source).</p>
      <ul className="mt-3 space-y-2">
        {list.slice(0, 60).map((i) => (
          <li key={i.link} className="rounded-xl border border-beige bg-white p-3">
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <p className="text-xs text-ardoise/70">{i.feedName} · {i.category} · {i.territory} · {fmt(i.date)}</p>
                <a href={i.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-foret underline">{i.title}</a>
                {i.excerpt && <p className="text-sm">{i.excerpt}</p>}
              </div>
              <button type="button" aria-pressed={favs.includes(i.link)} aria-label={favs.includes(i.link) ? "Retirer des favoris" : "Ajouter aux favoris"} onClick={() => setFavs(favs.includes(i.link) ? favs.filter((x) => x !== i.link) : [...favs, i.link].slice(-200))} className="p-1">
                <Star size={18} className={favs.includes(i.link) ? "fill-current text-terre" : "text-ardoise/50"} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
