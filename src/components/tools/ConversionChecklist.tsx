"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { useLocal } from "@/lib/local-store";
import { CONVERSION_STEPS } from "@/content/articles/bio";

/** Suivi personnel du parcours de conversion, stocké uniquement sur l'appareil. */
export function ConversionChecklist() {
  const [done, setDone, ready] = useLocal<Record<string, boolean>>("agriterre:bio-conversion", {});
  const count = CONVERSION_STEPS.filter((s) => done[s.id]).length;
  return (
    <div className="rounded-2xl border border-beige bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl">Mon projet de conversion</h2>
        <p className="text-sm text-ardoise/80" aria-live="polite">{ready ? `${count} / ${CONVERSION_STEPS.length} étapes` : ""}</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-vert-clair" aria-hidden>
        <div className="h-full bg-agri transition-all" style={{ width: `${(count / CONVERSION_STEPS.length) * 100}%` }} />
      </div>
      <ol className="mt-4 space-y-2">
        {CONVERSION_STEPS.map((s, i) => (
          <li key={s.id}>
            <label className="flex cursor-pointer gap-3 rounded-xl p-2 hover:bg-vert-clair/50">
              <input type="checkbox" className="sr-only" checked={!!done[s.id]} onChange={(e) => setDone({ ...done, [s.id]: e.target.checked })} />
              {done[s.id] ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-agri" aria-hidden /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-ardoise/40" aria-hidden />}
              <span>
                <span className="font-semibold">{i + 1}. {s.title}</span>
                <span className="block text-sm text-ardoise/80">{s.detail}</span>
              </span>
            </label>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-xs text-ardoise/70">Votre progression est enregistrée uniquement dans ce navigateur. Cet outil est un aide-mémoire : il ne remplace ni un diagnostic de conversion ni l&apos;avis d&apos;un conseiller.</p>
    </div>
  );
}
