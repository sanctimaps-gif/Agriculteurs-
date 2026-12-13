import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Callout } from "@/components/ui/bits";
import { DEBATE_SECTIONS, DOSSIERS, PLANNED_THEMES, positionsFor } from "@/lib/debates/dossiers";

export const metadata = { title: "Débats agricoles — comprendre les grands enjeux" };

export default function Page() {
  return (
    <PageShell sectionId="debats" intro="Un espace pluraliste pour comprendre les positions, les arguments, les données et les incertitudes — sans prendre parti à votre place.">
      <Callout title="Méthode">
        Chaque dossier suit les mêmes {DEBATE_SECTIONS.length} parties. Les faits établis, le cadre juridique, les propositions non adoptées et les sujets débattus sont signalés. Une partie non encore rédigée est indiquée « à documenter » plutôt que comblée par des suppositions, et aucune position n&apos;est attribuée à une organisation sans son document original. Toutes les affirmations n&apos;ont pas le même niveau de preuve.
      </Callout>
      <ul className="mt-6 grid gap-4 md:grid-cols-2">
        {DOSSIERS.map((d) => {
          const done = Object.keys(d.sections).length + 1;
          return (
            <li key={d.slug} className="rounded-2xl border border-beige bg-white p-4">
              <p className="text-xs text-terre">{d.themes.join(" · ")}</p>
              <h2 className="text-xl font-semibold"><Link href={`/debats/${d.slug}`} className="hover:underline">{d.title}</Link></h2>
              <p className="mt-1 text-sm">{d.summary}</p>
              <p className="mt-2 text-xs text-ardoise/70">{done} parties sur {DEBATE_SECTIONS.length} rédigées · {positionsFor(d.slug).length} position(s) documentée(s)</p>
            </li>
          );
        })}
      </ul>
      <h2 className="mt-10 text-2xl">Dossiers à venir</h2>
      <ul className="mt-2 flex flex-wrap gap-2 text-sm">{PLANNED_THEMES.map((t) => <li key={t} className="rounded-full border border-beige bg-white px-3 py-1 text-ardoise/70">{t}</li>)}</ul>
      <p className="mt-6 text-sm">Voir aussi : <Link className="underline" href="/revendications">revendications des organisations</Link>, <Link className="underline" href="/organisations">organisations agricoles</Link>, <Link className="underline" href="/comparateurs">comparateurs</Link>.</p>
    </PageShell>
  );
}
