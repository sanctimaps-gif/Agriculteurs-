import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { Callout, Card, Badge, ExtLink } from "@/components/ui/bits";
import { fetchAllFeeds, parseFeedConfig } from "@/lib/news/rss";

export const metadata = { title: "Actualités agricoles" };
export const revalidate = 3600;

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "date non fournie par le flux");

export default async function Page() {
  const feeds = parseFeedConfig(process.env.NEWS_FEEDS);
  const { items, errors } = feeds.length ? await fetchAllFeeds(feeds) : { items: [], errors: [] };
  return (
    <PageShell sectionId="actualites" intro="Les titres des flux d'information déclarés par l'administrateur, avec la source, la date et un lien vers l'article original. AgriTerre ne reproduit pas les articles.">
      {feeds.length === 0 ? (
        <Callout tone="warning" title="Aucun flux d'actualités configuré">
          Cette rubrique agrège uniquement des flux RSS ou Atom publics déclarés dans la variable <code>NEWS_FEEDS</code> (format <code>id|Nom|URL|categorie|territoire</code>).
          Aucun flux n&apos;est configuré sur cette installation : aucune actualité n&apos;est affichée plutôt que d&apos;en inventer. Voir le guide de déploiement.
        </Callout>
      ) : (
        <>
          <p className="mb-4 text-sm text-ardoise/80">{feeds.length} flux suivis · mise à jour au plus toutes les heures · {items.length} titres.</p>
          {errors.length > 0 && (
            <Callout tone="warning" title="Flux momentanément indisponibles">
              {errors.map((e) => `${e.feed} (${e.error})`).join(" · ")}
            </Callout>
          )}
          <ul className="mt-4 grid gap-3">
            {items.map((i) => (
              <li key={i.link}>
                <Card>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge tone="beige">{i.feedName}</Badge>
                    <Badge tone="gris">{i.category}</Badge>
                    <span className="text-ardoise/70">{fmt(i.date)}</span>
                  </div>
                  <h2 className="mt-2 text-lg"><ExtLink href={i.link}>{i.title}</ExtLink></h2>
                  {i.excerpt && <p className="mt-1 text-sm text-ardoise/85">{i.excerpt}</p>}
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
      <Callout title="Distinguer annonce et loi">
        Une annonce gouvernementale, un projet de loi ou une proposition de la Commission européenne ne sont pas des règles en vigueur.
        Pour le droit applicable, consultez la rubrique <Link href="/reglementation" className="underline">Réglementation</Link>, Légifrance et EUR-Lex.
      </Callout>
    </PageShell>
  );
}
