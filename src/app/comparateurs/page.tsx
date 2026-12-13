import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { Comparator } from "@/components/data/Comparator";
import { FarmComparison } from "@/components/data/FarmComparison";
import { withBase } from "@/lib/runtime";
import { ArticleBody } from "@/components/article/ArticleBody";
import { Card } from "@/components/ui/bits";
import { SYSTEMES_ARTICLE } from "@/content/articles/comparatifs";

export const metadata = { title: "Comparatifs agricoles" };

const PAIRS: [string, string][] = [["France / Allemagne", "FRA,DEU"], ["France / Espagne", "FRA,ESP"], ["France / Italie", "FRA,ITA"], ["UE / États-Unis / Canada", "EUU,USA,CAN"], ["UE / Afrique subsaharienne", "EUU,SSF"], ["Brésil / Argentine", "BRA,ARG"], ["Chine / Inde", "CHN,IND"]];

export default function Page() {
  return (
    <PageShell sectionId="comparateurs" wide intro="Comparer des pays avec des données officielles, et comparer des modèles agricoles avec des études publiées.">
      <nav aria-label="Types de comparaison" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[["#pays", "Pays et zones"], ["#exploitations", "Exploitations virtuelles"], ["#systemes", "Systèmes agricoles"], ["#dossiers", "Dossiers scientifiques"]].map(([h, l]) => <a key={h} href={h} className="rounded-full border border-foret/30 bg-white px-3 py-1 hover:bg-vert-clair">{l}</a>)}
      </nav>
      <h2 id="dossiers" className="scroll-mt-24 text-2xl">Dossiers scientifiques</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <Card href="/comparateurs/ogm"><h2 className="text-xl">OGM et NGT</h2><p className="mt-1 text-sm text-ardoise/80">Droit européen et français, synthèses scientifiques, points de débat.</p></Card>
        <Card href="/comparateurs/bio-conventionnel"><h2 className="text-xl">Bio et conventionnel</h2><p className="mt-1 text-sm text-ardoise/80">Rendements, biodiversité, environnement : méta-analyses et limites.</p></Card>
      </div>
      <p className="mt-2 text-sm">Les positions des acteurs sur ces sujets sont présentées dans les <a className="underline" href={withBase("/debats/")}>dossiers de débat</a>. Aucun système n&apos;est supposé universellement supérieur à un autre.</p>
      <h2 id="pays" className="mt-10 scroll-mt-24 text-2xl">Comparateur de pays</h2>
      <p className="mt-1 text-sm text-ardoise/80">Données de la Banque mondiale interrogées en direct, jusqu&apos;à 8 pays ou zones. Export CSV avec source et date d&apos;extraction.</p>
      <p className="mt-2 flex flex-wrap gap-2 text-sm">Comparaisons fréquentes : {PAIRS.map(([l, c]) => <a key={c} className="rounded-full border border-beige bg-white px-3 py-0.5 hover:border-agri" href={withBase(`/comparateurs/?pays=${c}#pays`)}>{l}</a>)}</p>
      <p className="mt-1 text-xs text-ardoise/70">Exploitations, agriculture biologique, prix et coûts de production : ces séries (Eurostat, Agreste, FAOSTAT) ne sont pas encore connectées et ne sont donc pas proposées. Une même définition et une même unité sont utilisées pour tous les pays d&apos;une comparaison.</p>
      <div className="mt-4">
        <Suspense fallback={<p>Chargement du comparateur…</p>}>
          <Comparator />
        </Suspense>
      </div>
      <section id="exploitations" className="mt-12 scroll-mt-24 rounded-2xl border border-beige bg-white p-4">
        <h2 className="text-2xl">Exploitations virtuelles</h2>
        <p className="mt-1 text-sm text-ardoise/80">Comparez les exploitations et scénarios créés dans le simulateur (données de cet appareil).</p>
        <div className="mt-3"><FarmComparison /></div>
      </section>
      <div id="systemes" className="mt-12 scroll-mt-24">
        <ArticleBody article={SYSTEMES_ARTICLE} toc={false} />
      </div>
    </PageShell>
  );
}
