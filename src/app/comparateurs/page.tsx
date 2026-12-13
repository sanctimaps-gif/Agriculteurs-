import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Comparator } from "@/components/data/Comparator";
import { ArticleBody } from "@/components/article/ArticleBody";
import { Card } from "@/components/ui/bits";
import { SYSTEMES_ARTICLE } from "@/content/articles/comparatifs";

export const metadata = { title: "Comparatifs agricoles" };

export default function Page() {
  return (
    <PageShell sectionId="comparateurs" wide intro="Comparer des pays avec des données officielles, et comparer des modèles agricoles avec des études publiées.">
      <div className="grid gap-4 md:grid-cols-2">
        <Card href="/comparateurs/ogm"><h2 className="text-xl">OGM et NGT</h2><p className="mt-1 text-sm text-ardoise/80">Droit européen et français, synthèses scientifiques, points de débat.</p></Card>
        <Card href="/comparateurs/bio-conventionnel"><h2 className="text-xl">Bio et conventionnel</h2><p className="mt-1 text-sm text-ardoise/80">Rendements, biodiversité, environnement : méta-analyses et limites.</p></Card>
      </div>
      <h2 className="mt-10 text-2xl">Comparateur de pays</h2>
      <p className="mt-1 text-sm text-ardoise/80">Données de la Banque mondiale interrogées en direct, jusqu&apos;à 8 pays ou zones. Export CSV avec source et date d&apos;extraction.</p>
      <div className="mt-4">
        <Suspense fallback={<p>Chargement du comparateur…</p>}>
          <Comparator />
        </Suspense>
      </div>
      <div id="systemes" className="mt-12 scroll-mt-24">
        <ArticleBody article={SYSTEMES_ARTICLE} toc={false} />
      </div>
    </PageShell>
  );
}
