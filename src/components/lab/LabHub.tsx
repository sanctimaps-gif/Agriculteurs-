"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LAB_EXPERIMENTS, LEVEL_LABEL, type LabLevel } from "@/lib/lab/experiments";
import { useLocal } from "@/lib/local-store";
import { LAB_PROGRESS_KEY, type LabProgress } from "./LabShared";

export function LabHub() {
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("");
  const [level, setLevel] = useState<LabLevel | "">("");
  const [progress] = useLocal<LabProgress>(LAB_PROGRESS_KEY, {});
  const domains = [...new Set(LAB_EXPERIMENTS.map((e) => e.domain))];
  const list = useMemo(() => LAB_EXPERIMENTS.filter((e) =>
    (!domain || e.domain === domain) && (!level || e.levels.includes(level)) &&
    (!q || (e.title + " " + e.summary).toLowerCase().includes(q.toLowerCase()))), [q, domain, level]);
  const sel = "rounded-lg border border-ardoise/20 bg-white px-2 py-1.5 text-sm";
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="search">
        <input aria-label="Rechercher une expérience" placeholder="Rechercher une expérience…" className={`${sel} min-w-56 flex-1`} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Domaine" className={sel} value={domain} onChange={(e) => setDomain(e.target.value)}>
          <option value="">Tous les domaines</option>{domains.map((d) => <option key={d}>{d}</option>)}
        </select>
        <select aria-label="Niveau" className={sel} value={level} onChange={(e) => setLevel(e.target.value as LabLevel | "")}>
          <option value="">Tous les niveaux</option>{Object.entries(LEVEL_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
      <ul className="mt-5 grid gap-4 md:grid-cols-2">
        {list.map((e) => {
          const p = progress[e.quizId];
          return (
            <li key={e.slug} className="rounded-2xl border border-beige bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-terre">{e.domain} · {e.levels.map((l) => LEVEL_LABEL[l]).join(", ")}</p>
              <h2 className="mt-1 text-xl font-semibold"><Link href={`/lab/${e.slug}`} className="hover:underline">{e.title}</Link></h2>
              <p className="mt-1 text-sm">{e.summary}</p>
              {p && <p className="mt-2 text-xs text-agri">Quiz réalisé{typeof p.quiz === "number" ? ` — score ${Math.round(p.quiz * 100)} %` : ""} (enregistré sur cet appareil)</p>}
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="mt-4 text-sm">Aucune expérience ne correspond à ces filtres.</p>}
    </div>
  );
}
