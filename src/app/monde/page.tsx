import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { Card } from "@/components/ui/bits";
import { COUNTRIES, INTERNATIONAL_ORGS, MONDE_ARTICLE } from "@/content/articles/europe-monde";
import { getSource } from "@/content/sources";

export const metadata = { title: "Agriculture mondiale" };

export default function Page() {
  const continents = [...new Set(COUNTRIES.map((c) => c.continent))];
  return (
    <PageShell sectionId="monde" intro="Panorama mondial, profils de pays avec indicateurs en direct de la Banque mondiale, et organisations internationales.">
      <ArticleBody article={MONDE_ARTICLE} toc={false} />
      <section id="pays" className="mt-12 scroll-mt-24" aria-labelledby="h-pays">
        <h2 id="h-pays" className="text-2xl">Profils de pays</h2>
        {continents.map((ct) => (
          <div key={ct} className="mt-4">
            <h3 className="text-lg text-terre">{ct}</h3>
            <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {COUNTRIES.filter((c) => c.continent === ct).map((c) => (
                <Card key={c.iso3} href={`/monde/${c.iso3.toLowerCase()}`}>
                  <p className="font-semibold text-foret">{c.name}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ardoise/80">{c.summary}</p>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </section>
      <section id="organisations" className="mt-12 scroll-mt-24" aria-labelledby="h-oi">
        <h2 id="h-oi" className="text-2xl">Organisations internationales</h2>
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {INTERNATIONAL_ORGS.map((o) => {
            const s = getSource(o.sourceId);
            return (
              <li key={o.sourceId} className="rounded-xl border border-beige bg-white p-4">
                <a href={s?.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-foret hover:underline">{o.acronym}</a>
                <p className="mt-1 text-sm">{o.role}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </PageShell>
  );
}
