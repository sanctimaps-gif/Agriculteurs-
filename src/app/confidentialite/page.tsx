import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";

export const metadata = { title: "Confidentialité" };

export default function Page() {
  return (
    <PageShell sectionId="accueil" title="Confidentialité et données personnelles" breadcrumbs={[{ label: "Confidentialité" }]} noFavorite>
      <div className="prose-agri max-w-3xl">
        <h2>Ce qui reste sur votre appareil</h2>
        <p>Sans compte, AgriTerre fonctionne entièrement en local : favoris, historique, préférences, conversations avec les assistants, projet d&apos;orientation et données d&apos;exploitation sont stockés dans votre navigateur (localStorage). Vous pouvez les exporter ou les supprimer depuis <Link href="/mon-espace">Mon espace</Link>.</p>
        <h2>Ce qui est envoyé à un serveur</h2>
        <ul>
          <li><strong>Questions aux assistants IA</strong> : le texte de la conversation (et le document éventuellement joint) est transmis au serveur AgriTerre puis au fournisseur du modèle (Anthropic) pour produire la réponse. N&apos;y mettez pas de données personnelles sensibles. La journalisation pour contrôle qualité est désactivée par défaut et, si elle est activée par l&apos;administrateur, ne conserve aucun identifiant ni adresse IP.</li>
          <li><strong>Météo</strong> : seules les coordonnées du lieu recherché (arrondies à 2 décimales, soit environ 1 km) sont transmises au fournisseur météo. La géolocalisation du navigateur n&apos;est utilisée que si vous cliquez sur « Me localiser ».</li>
          <li><strong>Compte (si configuré)</strong> : e-mail et données que vous choisissez de synchroniser, protégés par des règles d&apos;accès au niveau des lignes (RLS).</li>
        </ul>
        <h2>Mineurs</h2>
        <p>Aucune donnée n&apos;est demandée pour consulter AgriOrientation. Les identifiants Parcoursup ne sont jamais demandés. Aucune position géographique précise n&apos;est rendue publique. Les espaces communautaires sont modérés.</p>
        <h2>Cartes</h2>
        <p>Les fonds de carte sont chargés depuis les serveurs de tuiles d&apos;OpenStreetMap, qui reçoivent votre adresse IP comme pour tout site affichant ces cartes.</p>
        <h2>Vos droits</h2>
        <p>Pour un compte, vous pouvez exporter et supprimer vos données depuis la page Compte. Les règles applicables (RGPD) et le responsable de traitement doivent être précisés par l&apos;exploitant de l&apos;instance déployée.</p>
      </div>
    </PageShell>
  );
}
