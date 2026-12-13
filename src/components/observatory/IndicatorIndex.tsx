"use client";

import Link from "next/link";
import { useState } from "react";
import { THEME_LABELS, WB_INDICATORS } from "@/lib/data/worldbank";
import { indicatorSlug } from "@/lib/observatory/indicators";

export function IndicatorIndex() {
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState("");
  const list = WB_INDICATORS.filter((i) => (!theme || i.theme === theme) && (!q || (i.label + " " + i.code).toLowerCase().includes(q.toLowerCase())));
  const themes = Object.entries(THEME_LABELS).filter(([k]) => list.some((i) => i.theme === k));
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search">
        <input aria-label="Rechercher un indicateur" placeholder="Rechercher un indicateur…" className={`${sel} flex-1`} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Thème" className={sel} value={theme} onChange={(e) => setTheme(e.target.value)}><option value="">Tous les thèmes</option>{Object.entries(THEME_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      {themes.map(([k, label]) => (
        <section key={k} className="mt-6">
          <h2 className="text-xl">{label}</h2>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {list.filter((i) => i.theme === k).map((i) => (
              <li key={i.code}><Link href={`/observatoire/${indicatorSlug(i.code)}`} className="block h-full rounded-xl border border-beige bg-white p-3 hover:border-agri"><span className="font-semibold text-foret">{i.label}</span><br /><span className="text-xs text-ardoise/70">{i.unit} · {i.code}</span></Link></li>
            ))}
          </ul>
        </section>
      ))}
      {list.length === 0 && <p className="mt-4 text-sm">Aucun indicateur ne correspond.</p>}
    </div>
  );
}
