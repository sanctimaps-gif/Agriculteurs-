import { PageShell } from "@/components/layout/PageShell";
import { Community } from "@/components/community/Community";

export const metadata = { title: "Communauté" };

const CHARTE = [
  "Respect des personnes : pas d'insulte, de harcèlement ni de discrimination.",
  "Pas de données personnelles : ni adresse, ni téléphone, ni localisation précise d'une exploitation.",
  "Citer ses sources pour toute information factuelle ; distinguer opinion et fait.",
  "Pas de publicité non sollicitée.",
  "Protection des mineurs : les groupes peuvent être fermés aux mineurs ; tout contenu inquiétant peut être signalé (motif « mineur en danger »).",
  "Les modérateurs peuvent masquer un contenu contraire à la charte ; les actions de modération sont journalisées.",
];

export default function Page() {
  return (
    <PageShell sectionId="communaute" intro="Échanger entre agriculteurs, étudiants, enseignants, chercheurs et citoyens, dans un espace modéré.">
      <Community />
      <section className="mt-10 rounded-2xl border border-beige bg-white p-5" aria-labelledby="h-charte">
        <h2 id="h-charte" className="text-xl">Charte de la communauté</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">{CHARTE.map((c) => <li key={c}>{c}</li>)}</ul>
      </section>
    </PageShell>
  );
}
