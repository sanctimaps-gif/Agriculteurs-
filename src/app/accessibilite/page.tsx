import { PageShell } from "@/components/layout/PageShell";

export const metadata = { title: "Accessibilité" };

export default function Page() {
  return (
    <PageShell sectionId="accueil" title="Accessibilité" breadcrumbs={[{ label: "Accessibilité" }]} noFavorite>
      <div className="prose-agri max-w-3xl">
        <p>AgriTerre vise la conformité au RGAA (référentiel général d&apos;amélioration de l&apos;accessibilité) et aux WCAG 2.2 niveau AA.</p>
        <h2>Mesures en place</h2>
        <ul>
          <li>Lien d&apos;évitement « Aller au contenu », navigation entièrement au clavier, focus visible.</li>
          <li>Structure de titres hiérarchique, fil d&apos;Ariane, langue du document déclarée.</li>
          <li>Contrastes de la palette vérifiés pour le texte courant (vert forêt et gris foncé sur fond clair).</li>
          <li>Libellés explicites sur les champs et boutons d&apos;icônes ; zones de réponse de l&apos;IA annoncées (aria-live).</li>
          <li>Graphiques accompagnés de tableaux de données équivalents.</li>
          <li>Tests automatisés d&apos;accessibilité (axe-core) sur les pages principales.</li>
        </ul>
        <h2>Limites connues</h2>
        <ul>
          <li>La carte interactive reste difficile à utiliser sans la vue : ses informations sont aussi disponibles sous forme de listes.</li>
          <li>Aucun audit RGAA complet n&apos;a encore été réalisé par un organisme tiers.</li>
        </ul>
      </div>
    </PageShell>
  );
}
