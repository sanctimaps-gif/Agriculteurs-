import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { WbDashboard } from "@/components/data/WbDashboard";
import { AlertsPanel } from "@/components/live/AlertsPanel";
import { NewsBrowser } from "@/components/live/NewsBrowser";
import { Callout, SourceList } from "@/components/ui/bits";
import { ref } from "@/content/encyclopedie/schema";
import { fetchAllFeeds, parseFeedConfig } from "@/lib/news/rss";

export const metadata = { title: "AgriTerre en direct — observatoire et actualités" };
export const revalidate = 3600;

const MARKETS = ["Céréales", "Oléagineux", "Protéagineux", "Lait", "Viande bovine", "Viande porcine", "Volailles", "Œufs", "Fruits", "Légumes", "Vins", "Sucre"];

export default async function Page() {
  const feeds = parseFeedConfig(process.env.NEWS_FEEDS);
  const { items, errors } = feeds.length ? await fetchAllFeeds(feeds) : { items: [], errors: [] };
  const fetchedAt = new Date().toISOString();
  return (
    <PageShell sectionId="en-direct" wide intro="Suivre l'agriculture en France, en Europe et dans le monde : indicateurs datés, actualités des sources déclarées, alertes personnalisées. Chaque valeur affiche son année et sa source.">
      <nav aria-label="Dans cette page" className="mb-6 flex flex-wrap gap-2 text-sm">
        {[["#indicateurs", "Indicateurs"], ["#marches", "Marchés"], ["#actualites", "Actualités"], ["#alertes", "Alertes"], ["#historique", "Historique"]].map(([h, l]) => <a key={h} href={h} className="rounded-full border border-foret/30 bg-white px-3 py-1 hover:bg-vert-clair">{l}</a>)}
      </nav>

      <section id="indicateurs" aria-labelledby="h-ind">
        <h2 id="h-ind" className="text-2xl">Tableau de bord France · Union européenne · Monde</h2>
        <p className="mt-1 text-sm text-ardoise/80">Dernière valeur publiée par la Banque mondiale (compilant FAO, OIT, instituts nationaux) : ce sont des séries annuelles, pas des données en temps réel.</p>
        <h3 className="mt-4 text-lg">Surfaces et production</h3>
        <div className="mt-2"><WbDashboard codes={["AG.LND.AGRI.ZS", "AG.LND.CREL.HA", "AG.PRD.CREL.MT", "AG.PRD.CROP.XD", "AG.PRD.LVSK.XD", "AG.YLD.CREL.KG"]} /></div>
        <h3 className="mt-6 text-lg">Emploi, échanges, ressources</h3>
        <div className="mt-2"><WbDashboard codes={["SL.AGR.EMPL.ZS", "TX.VAL.FOOD.ZS.UN", "TM.VAL.FOOD.ZS.UN", "ER.H2O.FWAG.ZS", "SN.ITK.DEFC.ZS", "NV.AGR.TOTL.ZS"]} /></div>
        <p className="mt-3 text-sm">Nombre d&apos;exploitations, aides PAC, surfaces bio par État membre : ces séries viennent d&apos;Agreste, d&apos;Eurostat et de la Commission européenne, dont les connecteurs ne sont pas encore branchés. Consultez les rubriques <Link className="underline" href="/france">France</Link>, <Link className="underline" href="/europe">Europe</Link> et <Link className="underline" href="/bio">Bio</Link>.</p>
      </section>

      <section id="marches" aria-labelledby="h-mar" className="mt-10">
        <h2 id="h-mar" className="text-2xl">Marchés agricoles</h2>
        <Callout tone="warning" title="À configurer — aucun prix affiché">
          AgriTerre n&apos;affiche aucun cours tant qu&apos;une source officielle n&apos;est pas connectée et testée. Les cotations publiées par FranceAgriMer ou la Commission européenne sont des <strong>publications périodiques</strong> (hebdomadaires ou mensuelles), jamais des cotations en temps réel. En attendant, consultez directement :
          {" "}<a className="underline" href="https://visionet.franceagrimer.fr" target="_blank" rel="noopener noreferrer">VISIONet (FranceAgriMer)</a> et le <a className="underline" href="https://agridata.ec.europa.eu" target="_blank" rel="noopener noreferrer">portail agri-food data de la Commission européenne</a>.
        </Callout>
        <ul className="mt-3 flex flex-wrap gap-2 text-sm">{MARKETS.map((m) => <li key={m} className="rounded-full border border-beige bg-white px-3 py-1 text-ardoise/70">{m} — source à connecter</li>)}</ul>
      </section>

      <section id="actualites" aria-labelledby="h-act" className="mt-10">
        <h2 id="h-act" className="text-2xl">Actualités</h2>
        {feeds.length === 0 ? (
          <Callout tone="warning" title="Aucun flux d'actualités configuré">Les actualités proviennent uniquement des flux RSS publics déclarés par l&apos;administrateur (variable <code>NEWS_FEEDS</code>). Aucun n&apos;est configuré ici : rien n&apos;est affiché plutôt que d&apos;inventer.</Callout>
        ) : (
          <>
            {errors.length > 0 && <p className="mb-2 text-sm text-terre">Flux indisponibles : {errors.map((e) => e.feed).join(", ")}</p>}
            <NewsBrowser items={items} fetchedAt={fetchedAt} />
          </>
        )}
      </section>

      <section id="alertes" aria-labelledby="h-al" className="mt-10">
        <h2 id="h-al" className="text-2xl">Alertes personnalisées</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <AlertsPanel />
          <div className="rounded-2xl border border-beige bg-white p-4 text-sm">
            <h3 className="text-lg font-semibold">Autres alertes</h3>
            <p className="mt-1">Les alertes sur les nouvelles statistiques, la réglementation, les aides, les marchés et les études nécessitent un compte et un service d&apos;envoi (base Supabase et tâche planifiée) : <strong>en attente de configuration externe</strong>. Les préférences seront enregistrées dans la table <code>user_alert_preferences</code>, protégée par RLS.</p>
          </div>
        </div>
      </section>

      <section id="historique" aria-labelledby="h-hist" className="mt-10">
        <h2 id="h-hist" className="text-2xl">Historique et évolution</h2>
        <p className="mt-1 text-sm">Les séries annuelles complètes, avec graphique, tableau et export CSV, sont dans l&apos;<Link className="underline" href="/observatoire">Observatoire</Link> (une fiche par indicateur) et le <Link className="underline" href="/comparateurs">comparateur de pays</Link>.</p>
      </section>

      <SourceList sources={[ref("worldbank-data"), ref("open-meteo"), ref("franceagrimer"), ref("agreste"), ref("eurostat"), ref("ec-agri"), ref("faostat")]} />
    </PageShell>
  );
}
