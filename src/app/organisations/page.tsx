import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { Callout } from "@/components/ui/bits";
import { ORGANISATIONS, ORGANISATIONS_ARTICLE, ORG_TYPE_LABELS, orgUrl, type Organisation } from "@/content/articles/acteurs";

export const metadata = { title: "Syndicats et organisations" };

export default function Page() {
  const types = Object.keys(ORG_TYPE_LABELS) as Organisation["type"][];
  return (
    <PageShell sectionId="organisations" intro="Syndicats agricoles, organisations professionnelles, coopératives et ONG : qui sont-ils, et où lire leurs positions ?">
      <Callout title="Neutralité">
        AgriTerre présente les organisations de façon factuelle et n&apos;attribue aucune position sans déclaration publique sourcée et datée. Pour connaître la position d&apos;une organisation sur un sujet, consultez sa source officielle ou demandez à l&apos;assistant de la rubrique, qui cite les publications d&apos;origine.
      </Callout>
      {types.map((t) => (
        <section key={t} className="mt-10" aria-labelledby={`h-${t}`}>
          <h2 id={`h-${t}`} className="text-2xl">{ORG_TYPE_LABELS[t]}</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {ORGANISATIONS.filter((o) => o.type === t).map((o) => (
              <article key={o.sourceId} id={o.sourceId} className="scroll-mt-24 rounded-xl border border-beige bg-white p-4">
                <h3 className="text-lg">{o.name}</h3>
                <p className="mt-1 text-sm">{o.presentation}</p>
                <a href={orgUrl(o)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-agri underline">Site officiel et positions</a>
              </article>
            ))}
          </div>
        </section>
      ))}
      <div className="mt-12">
        <ArticleBody article={ORGANISATIONS_ARTICLE} toc={false} />
      </div>
    </PageShell>
  );
}
