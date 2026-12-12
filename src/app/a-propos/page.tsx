import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { SOURCE_LEVEL_LABELS } from "@/content/sources";

export const metadata = { title: "À propos et méthode" };

export default function Page() {
  return (
    <PageShell sectionId="bibliotheque" title="À propos d'AgriTerre et méthode éditoriale" breadcrumbs={[{ label: "À propos" }]} noFavorite>
      <div className="prose-agri max-w-3xl">
        <p>AgriTerre est une plateforme consacrée à l&apos;ensemble du monde agricole : comprendre son fonctionnement, apprendre ses sciences, découvrir ses acteurs, suivre ses évolutions, comparer ses modèles, accompagner ses professionnels et préparer son avenir.</p>
        <h2>Nos règles</h2>
        <ul>
          <li>Aucune statistique, source, citation ou lien n&apos;est inventé. Toute donnée chiffrée affiche sa provenance, son année, son territoire et son unité.</li>
          <li>Les données affichées en direct (Banque mondiale, météo) sont datées au moment de la consultation ; les données éditoriales indiquent leur date de vérification.</li>
          <li>Une proposition ou une annonce n&apos;est jamais présentée comme une loi : chaque texte porte un statut juridique.</li>
          <li>Les positions des organisations ne sont présentées qu&apos;avec une source primaire. AgriTerre ne favorise aucune organisation.</li>
          <li>Les hypothèses, résultats expérimentaux et connaissances établies sont distingués.</li>
          <li>Les fonctionnalités non configurées sont signalées comme telles (<Link href="/statut">statut des fonctionnalités</Link>).</li>
        </ul>
        <h2>Hiérarchie des sources</h2>
        <ol>
          {Object.entries(SOURCE_LEVEL_LABELS).map(([k, v]) => <li key={k}>{v}</li>)}
        </ol>
        <p>Cette classification n&apos;est pas un classement automatique de vérité : une organisation syndicale est la source primaire de ses propres revendications, une ONG de ses campagnes, un ministère de ses décisions, un organisme statistique de ses données. Une publication scientifique est évaluée selon sa méthode, son contexte et sa qualité. Un sujet controversé n&apos;est jamais traité avec une seule catégorie de sources.</p>
        <h2>Les assistants IA</h2>
        <p>Chaque rubrique dispose de son assistant spécialisé. Tous reposent sur un moteur commun (modèle Claude d&apos;Anthropic), cherchent d&apos;abord dans la bibliothèque AgriTerre, puis — si vous l&apos;autorisez — sur le web <strong>limité aux domaines des sources autorisées de la rubrique</strong>, et citent leurs références. Ils peuvent se tromper : vérifiez toujours les sources citées. Ils ne remplacent ni un conseiller, ni un vétérinaire, ni un juriste, ni un conseiller d&apos;orientation.</p>
        <h2>Contenus éditoriaux</h2>
        <p>Les fiches de l&apos;encyclopédie présentent des connaissances agronomiques générales et renvoient aux instituts techniques et organismes officiels pour les références chiffrées et les préconisations locales. Les fiches signalées « en rédaction » sont incomplètes.</p>
      </div>
    </PageShell>
  );
}
