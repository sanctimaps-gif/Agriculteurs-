import { PageShell } from "@/components/layout/PageShell";
import { Callout } from "@/components/ui/bits";
import { SourceRegistry } from "@/components/library/SourceRegistry";
import { SOURCES } from "@/content/sources";

export const metadata = { title: "Registre des sources" };

export default function Page() {
  return (
    <PageShell sectionId="bibliotheque" title="Registre des sources" breadcrumbs={[{ href: "/bibliotheque", label: "Bibliothèque" }, { label: "Registre des sources" }]} wide
      intro="Toutes les sources utilisées par AgriTerre et par ses assistants, avec leur niveau de fiabilité, leur statut de vérification et leurs conditions de réutilisation.">
      <Callout title="Statuts honnêtes">
        Une source reste « À vérifier » tant que sa disponibilité n&apos;a pas été contrôlée (script <code>npm run sources:check</code> ou administration).
        La mention « API : oui » est réservée aux API effectivement appelées par AgriTerre.
      </Callout>
      <div className="mt-6"><SourceRegistry sources={SOURCES} /></div>
    </PageShell>
  );
}
