"use client";

import Link from "next/link";
import { Download, Star, Trash2 } from "lucide-react";
import { KEYS, useLocal } from "@/lib/local-store";
import { INTEREST_LABELS, METIERS, PARCOURSUP_LINKS, type Interest } from "@/content/orientation";

interface Projet {
  interests: Interest[];
  metiers: string[];
  notes: string;
  etapes: Record<string, boolean>;
}

const EMPTY: Projet = { interests: [], metiers: [], notes: "", etapes: {} };

const ETAPES = [
  ["explorer", "Explorer les métiers qui m'attirent (fiches ONISEP)"],
  ["rencontrer", "Rencontrer des professionnels, faire un stage ou une journée découverte"],
  ["formations", "Repérer les formations (ONISEP, Chlorofil, salons, portes ouvertes)"],
  ["parcoursup", "Consulter les formations sur le site officiel Parcoursup si je suis concerné(e)"],
  ["alternance", "Me renseigner sur l'apprentissage et l'alternance"],
  ["echanger", "En parler avec mon professeur principal ou un psychologue de l'Éducation nationale"],
] as const;

/** « Mon projet d'avenir » : tout est stocké localement ; aucun identifiant n'est demandé. */
export function OrientationProject() {
  const [p, setP, ready] = useLocal<Projet>(KEYS.orientation, EMPTY);
  const projet = { ...EMPTY, ...p };
  const toggleInterest = (i: Interest) =>
    setP({ ...projet, interests: projet.interests.includes(i) ? projet.interests.filter((x) => x !== i) : [...projet.interests, i] });
  const toggleMetier = (slug: string) =>
    setP({ ...projet, metiers: projet.metiers.includes(slug) ? projet.metiers.filter((x) => x !== slug) : [...projet.metiers, slug] });

  const suggestions = projet.interests.length
    ? METIERS.map((m) => ({ m, score: m.interests.filter((i) => projet.interests.includes(i)).length }))
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
    : [];

  function exportJson() {
    const data = { exporteLe: new Date().toISOString(), ...projet, metiers: projet.metiers.map((s) => METIERS.find((m) => m.slug === s)?.name ?? s) };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    a.download = "mon-projet-avenir-agriterre.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (!ready) return <p>Chargement…</p>;

  return (
    <div className="space-y-8">
      <p className="rounded-xl bg-vert-clair p-3 text-sm">Votre projet est enregistré uniquement sur cet appareil : rien n&apos;est envoyé à AgriTerre, aucun compte ni identifiant Parcoursup n&apos;est demandé.</p>
      <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-gouts">
        <h2 id="h-gouts" className="text-xl">1. Ce qui me plaît</h2>
        <p className="text-sm text-ardoise/80">Questionnaire facultatif : cochez ce qui vous attire. Il propose des pistes, pas un verdict.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(INTEREST_LABELS) as Interest[]).map((i) => (
            <button key={i} type="button" aria-pressed={projet.interests.includes(i)} onClick={() => toggleInterest(i)}
              className={`rounded-full border px-3 py-1.5 text-sm ${projet.interests.includes(i) ? "border-foret bg-foret text-creme" : "border-beige bg-white hover:border-agri"}`}>
              {INTEREST_LABELS[i]}
            </button>
          ))}
        </div>
        {suggestions.length > 0 && (
          <div className="mt-4">
            <h3 className="font-semibold">Métiers à explorer</h3>
            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
              {suggestions.map(({ m }) => (
                <li key={m.slug} className="flex items-start justify-between gap-2 rounded-xl border border-beige p-3">
                  <Link href={`/orientation#${m.slug}`} className="text-sm font-semibold text-foret hover:underline">{m.name}</Link>
                  <button type="button" onClick={() => toggleMetier(m.slug)} aria-pressed={projet.metiers.includes(m.slug)} aria-label={`Ajouter ${m.name} à mon projet`} className="shrink-0">
                    <Star className={`h-5 w-5 ${projet.metiers.includes(m.slug) ? "fill-terre text-terre" : "text-ardoise/50"}`} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-retenus">
        <h2 id="h-retenus" className="text-xl">2. Les métiers que je retiens</h2>
        {projet.metiers.length === 0 ? (
          <p className="mt-1 text-sm text-ardoise/80">Aucun pour l&apos;instant : utilisez l&apos;étoile sur les suggestions ou dans la liste des métiers.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {projet.metiers.map((s) => {
              const m = METIERS.find((x) => x.slug === s);
              return (
                <li key={s} className="flex items-center justify-between gap-2 text-sm">
                  <span><strong>{m?.name ?? s}</strong>{m && <span className="text-ardoise/70"> — {m.acces}</span>}</span>
                  <button type="button" onClick={() => toggleMetier(s)} aria-label={`Retirer ${m?.name ?? s}`}><Trash2 className="h-4 w-4 text-ardoise/60" /></button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-etapes">
        <h2 id="h-etapes" className="text-xl">3. Mes prochaines étapes</h2>
        <ul className="mt-2 space-y-1">
          {ETAPES.map(([id, label]) => (
            <li key={id}>
              <label className="flex items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={!!projet.etapes[id]} onChange={(e) => setP({ ...projet, etapes: { ...projet.etapes, [id]: e.target.checked } })} />
                {label}
              </label>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">
          Site officiel : <a className="text-agri underline" href={PARCOURSUP_LINKS.information} target="_blank" rel="noopener noreferrer">parcoursup.gouv.fr</a>. AgriTerre ne vous demandera jamais vos identifiants Parcoursup et ne dépose aucun vœu à votre place.
        </p>
      </section>

      <section className="rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-notes">
        <h2 id="h-notes" className="text-xl">4. Mes notes</h2>
        <label htmlFor="notes" className="sr-only">Notes personnelles</label>
        <textarea id="notes" value={projet.notes} onChange={(e) => setP({ ...projet, notes: e.target.value.slice(0, 5000) })} rows={5}
          placeholder="Questions à poser, établissements visités, idées… (évitez d'y mettre des informations sensibles)"
          className="mt-2 w-full rounded-md border border-beige p-2 text-sm" />
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={exportJson} className="flex items-center gap-2 rounded-full bg-agri px-4 py-2 text-sm font-semibold text-white hover:bg-foret"><Download className="h-4 w-4" /> Exporter mon projet</button>
        <button type="button" onClick={() => confirm("Effacer tout le projet sur cet appareil ?") && setP(EMPTY)} className="rounded-full border border-beige bg-white px-4 py-2 text-sm">Tout effacer</button>
      </div>
      <p className="text-xs text-ardoise/70">Votre projet est enregistré uniquement dans ce navigateur. Aucune donnée n&apos;est envoyée. Ces suggestions ne garantissent ni une admission ni un emploi.</p>
    </div>
  );
}
