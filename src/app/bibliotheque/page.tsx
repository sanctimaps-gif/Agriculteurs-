import { PageShell } from "@/components/layout/PageShell";
import { Callout, Card, ExtLink } from "@/components/ui/bits";
import { SOURCES } from "@/content/sources";
import { ALL_CROPS } from "@/content/encyclopedie/cultures";
import { ELEVAGE } from "@/content/encyclopedie/elevage";
import { MATERIEL } from "@/content/encyclopedie/materiel";
import { ARTICLES } from "@/content/articles";
import { STUDIES } from "@/content/articles/comparatifs";

export const metadata = { title: "Bibliothèque documentaire" };

export default function Page() {
  const collections = [
    { href: "/encyclopedie/cultures", label: "Fiches cultures", n: ALL_CROPS.length },
    { href: "/encyclopedie/elevage", label: "Fiches élevage", n: ELEVAGE.length },
    { href: "/encyclopedie/materiel", label: "Fiches matériel", n: MATERIEL.length },
    { href: "/bibliotheque/sources", label: "Sources référencées", n: SOURCES.length },
  ];
  return (
    <PageShell sectionId="bibliotheque" intro="Tout ce qui alimente AgriTerre et ses assistants : fiches, dossiers thématiques, études scientifiques citées et registre des sources.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {collections.map((c) => (
          <Card key={c.href} href={c.href}><p className="text-3xl font-semibold text-foret">{c.n}</p><p>{c.label}</p></Card>
        ))}
      </div>

      <h2 className="mt-10 text-2xl">Dossiers thématiques</h2>
      <ul className="mt-3 grid gap-2 md:grid-cols-2">
        {ARTICLES.map((a) => (
          <li key={a.id}><Card href={a.url}><span className="font-semibold">{a.title}</span> <span className="text-sm text-ardoise/70">· {a.blocks.length} parties</span></Card></li>
        ))}
      </ul>

      <h2 className="mt-10 text-2xl">Études scientifiques citées</h2>
      <p className="mt-1 text-sm text-ardoise/80">Références publiées, avec lien DOI. Les résultats sont présentés dans les comparatifs avec leurs limites.</p>
      <ul className="mt-3 space-y-2 text-sm">
        {Object.values(STUDIES).map((s) => (
          <li key={s.url}><ExtLink href={s.url}>{s.title}</ExtLink> — {s.publisher}, {s.date}</li>
        ))}
      </ul>

      <div className="mt-10">
        <Callout title="Documents personnels et contributions">
          Vous pouvez faire analyser un PDF ou un fichier texte par l&apos;assistant de n&apos;importe quelle rubrique : le fichier est lu pour la réponse puis oublié, il n&apos;est pas stocké.
          Le dépôt de documents partagés dans la bibliothèque (avec modération) nécessite les comptes Supabase : <strong>à configurer</strong>.
        </Callout>
      </div>
    </PageShell>
  );
}
