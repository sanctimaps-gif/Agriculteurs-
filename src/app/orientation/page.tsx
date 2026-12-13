import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Callout, SourceList } from "@/components/ui/bits";
import { DIPLOMES, METIERS, ORIENTATION_SOURCES, PARCOURSUP_LINKS } from "@/content/orientation";

export const metadata = { title: "AgriOrientation — Métiers et formations" };

export default function Page() {
  const familles = [...new Set(METIERS.map((m) => m.famille))];
  return (
    <PageShell sectionId="orientation" intro="Découvrir les métiers de l'agriculture, du vivant et de l'environnement, les formations qui y mènent, et construire son projet.">
      <div className="flex flex-wrap gap-3">
        <Link href="/orientation/avenir" className="rounded-full bg-agri px-5 py-2 font-semibold text-white hover:bg-foret">Construire mon projet d&apos;avenir →</Link>
        <a href={PARCOURSUP_LINKS.information} target="_blank" rel="noopener noreferrer" className="rounded-full border border-beige bg-white px-5 py-2">Site officiel Parcoursup</a>
      </div>
      <div className="mt-6">
        <Callout title="Parcoursup">
          AgriTerre renvoie uniquement vers le site officiel Parcoursup pour la recherche de formations et le calendrier. Il ne demande jamais vos identifiants, ne dépose aucun vœu à votre place et ne garantit aucune admission.
        </Callout>
      </div>

      <h2 className="mt-10 text-2xl">Les métiers</h2>
      {familles.map((f) => (
        <section key={f} className="mt-5" aria-label={f}>
          <h3 className="text-lg text-terre">{f}</h3>
          <div className="mt-2 grid gap-3 md:grid-cols-2">
            {METIERS.filter((m) => m.famille === f).map((m) => (
              <article key={m.slug} id={m.slug} className="scroll-mt-24 rounded-xl border border-beige bg-white p-4">
                <h4 className="font-semibold text-foret">{m.name}</h4>
                <p className="mt-1 text-sm">{m.description}</p>
                <p className="mt-2 text-sm"><span className="font-semibold">Formations possibles : </span>{m.acces}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
      <p className="mt-4 text-sm text-ardoise/80">Salaires, débouchés et établissements : consultez les fiches officielles de l&apos;ONISEP et de France Travail (liens ci-dessous). AgriTerre n&apos;affiche pas de salaire sans source datée.</p>

      <h2 className="mt-10 text-2xl">Les diplômes de l&apos;enseignement agricole</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-beige bg-white">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-beige text-left"><th scope="col" className="p-3">Diplôme</th><th scope="col" className="p-3">Niveau</th><th scope="col" className="p-3">Durée</th><th scope="col" className="p-3">Contenu</th></tr></thead>
          <tbody>
            {DIPLOMES.map((d) => (
              <tr key={d.name} className="border-b border-beige/60 align-top last:border-0">
                <th scope="row" className="p-3 text-left font-semibold">{d.name}</th>
                <td className="p-3">{d.niveau}</td>
                <td className="p-3">{d.duree}</td>
                <td className="p-3">{d.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-ardoise/70">Niveaux du cadre national des certifications professionnelles. Formations accessibles en voie scolaire, apprentissage ou formation continue selon les cas.</p>
      <SourceList sources={ORIENTATION_SOURCES} />
    </PageShell>
  );
}
