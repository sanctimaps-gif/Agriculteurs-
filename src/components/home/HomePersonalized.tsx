"use client";
import Link from "next/link";
import { DEFAULT_PREFS, KEYS, useLocal, type PageRef, type Prefs } from "@/lib/local-store";

const PROFILES: { id: string; label: string; links: { href: string; label: string; text: string }[] }[] = [
  { id: "lyceen", label: "Collégien·ne / lycéen·ne", links: [
    { href: "/orientation", label: "AgriOrientation", text: "Découvrir les métiers et trouver une formation." },
    { href: "/orientation/avenir", label: "Métiers d'avenir", text: "Eau, climat, robotique, IA, biodiversité…" },
    { href: "/decouvrir", label: "Découvrir l'agriculture", text: "Les bases expliquées simplement." },
  ] },
  { id: "agriculteur", label: "Agriculteur·rice / éleveur·se", links: [
    { href: "/outils", label: "Outils professionnels", text: "Calculateurs avec hypothèses explicites." },
    { href: "/exploitation", label: "Mon exploitation", text: "Parcelles, interventions, récoltes, journal." },
    { href: "/meteo", label: "Météo agricole", text: "Prévisions, ETP, risques de gel." },
    { href: "/reglementation", label: "Réglementation et aides", text: "Textes et statuts juridiques." },
  ] },
  { id: "enseignant", label: "Enseignant·e", links: [
    { href: "/decouvrir", label: "Ressources pédagogiques", text: "Parcours par niveau." },
    { href: "/encyclopedie", label: "Encyclopédie", text: "Fiches à 4 niveaux de lecture." },
    { href: "/chiffres", label: "Données sourcées", text: "Graphiques réutilisables avec sources." },
  ] },
  { id: "chercheur", label: "Étudiant·e / chercheur·se", links: [
    { href: "/sciences", label: "Sciences et recherche", text: "Disciplines, méthodes, publications." },
    { href: "/comparateurs", label: "Comparateurs", text: "Pays, systèmes, OGM, bio." },
    { href: "/bibliotheque", label: "Bibliothèque", text: "Registre des sources et documents." },
  ] },
  { id: "citoyen", label: "Citoyen·ne curieux·se", links: [
    { href: "/alimentation", label: "Alimentation et filières", text: "D'où vient ce que je mange ?" },
    { href: "/france", label: "Agriculture française", text: "Territoires, histoire, modèles." },
    { href: "/organisations", label: "Qui représente les agriculteurs ?", text: "Syndicats, organisations, ONG." },
  ] },
];

export function HomePersonalized() {
  const [prefs, setPrefs] = useLocal<Prefs>(KEYS.prefs, DEFAULT_PREFS);
  const [history] = useLocal<PageRef[]>(KEYS.history, []);
  const active = PROFILES.filter((p) => prefs.profiles.includes(p.id));
  const shown = active.length ? active : PROFILES;

  return (
    <section aria-labelledby="pour-vous">
      <h2 id="pour-vous" className="text-2xl">Pour vous</h2>
      <p className="mt-1 text-sm text-ardoise/80">
        Choisissez un ou plusieurs centres d&apos;intérêt pour adapter l&apos;accueil (facultatif, modifiable à tout moment, enregistré sur cet appareil uniquement).
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {PROFILES.map((p) => {
          const on = prefs.profiles.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => setPrefs({ ...prefs, profiles: on ? prefs.profiles.filter((x) => x !== p.id) : [...prefs.profiles, p.id] })}
              className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-foret bg-foret text-white" : "border-beige bg-white hover:border-agri"}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.flatMap((p) => p.links).filter((l, i, arr) => arr.findIndex((x) => x.href === l.href) === i).slice(0, 9).map((l) => (
          <Link key={l.href} href={l.href} className="rounded-2xl border border-beige bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-agri">
            <p className="font-serif text-lg font-semibold text-foret">{l.label}</p>
            <p className="mt-1 text-sm text-ardoise/80">{l.text}</p>
          </Link>
        ))}
      </div>
      {history.length > 0 && (
        <div className="mt-6">
          <p className="text-sm font-semibold text-terre">Reprendre là où vous en étiez</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {history.slice(0, 6).map((h) => (
              <li key={h.path}><Link href={h.path} className="rounded-full bg-vert-clair px-3 py-1 text-sm text-foret hover:underline">{h.title}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
