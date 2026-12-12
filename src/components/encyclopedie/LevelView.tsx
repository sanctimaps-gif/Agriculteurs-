"use client";

import { useState } from "react";
import type { ContentLevel } from "@/lib/types";
import { DEFAULT_PREFS, KEYS, useLocal, type Prefs } from "@/lib/local-store";
import { LEVELS } from "@/content/encyclopedie/schema";
import { Prose } from "@/components/ui/bits";

export interface LevelItem {
  key: string;
  label: string;
  levels: ContentLevel[];
  text: string;
}

/**
 * Affiche une fiche selon quatre niveaux de lecture (découverte → professionnel).
 * Niveau par défaut : celui choisi dans « Mon espace » (stocké localement).
 */
export function LevelView({ summary, items, note }: { summary: string; items: LevelItem[]; note?: string }) {
  const [prefs] = useLocal<Prefs>(KEYS.prefs, DEFAULT_PREFS);
  const [chosen, setChosen] = useState<ContentLevel | null>(null);
  const level = chosen ?? prefs.level ?? "decouverte";
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? items : items.filter((i) => i.levels.includes(level));

  return (
    <div>
      <div role="radiogroup" aria-label="Niveau de lecture" className="flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l.id}
            role="radio"
            aria-checked={level === l.id}
            onClick={() => setChosen(l.id)}
            title={l.description}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              level === l.id ? "border-foret bg-foret text-creme" : "border-beige bg-white hover:border-agri"
            }`}
          >
            {l.label}
          </button>
        ))}
        <label className="ml-auto flex items-center gap-2 text-sm text-ardoise/80">
          <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
          Tout afficher
        </label>
      </div>
      <p className="mt-2 text-xs text-ardoise/70">{LEVELS.find((l) => l.id === level)?.description}</p>

      <div className="mt-6 rounded-2xl bg-vert-clair/60 p-5 text-lg leading-relaxed">{summary}</div>

      {note && <p className="mt-3 text-sm text-terre">{note}</p>}

      <div className="mt-6 space-y-6">
        {visible.map((i) => (
          <section key={i.key} aria-labelledby={`h-${i.key}`}>
            <h2 id={`h-${i.key}`} className="text-xl">{i.label}</h2>
            <div className="mt-1">
              <Prose text={i.text} />
            </div>
          </section>
        ))}
        {!visible.length && <p className="text-sm text-ardoise/70">Aucune rubrique détaillée à ce niveau pour l&apos;instant.</p>}
      </div>
    </div>
  );
}
