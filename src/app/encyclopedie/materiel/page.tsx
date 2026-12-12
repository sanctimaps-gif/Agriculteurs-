import { PageShell } from "@/components/layout/PageShell";
import { FicheList } from "@/components/encyclopedie/FicheList";
import { MATERIEL, MATERIEL_CATEGORY_LABELS } from "@/content/encyclopedie/materiel";

export const metadata = { title: "Matériel agricole" };

export default function Page() {
  return (
    <PageShell sectionId="materiel" breadcrumbs={[{ label: "Encyclopédie", href: "/encyclopedie" }, { label: "Matériel agricole" }]} intro="Fonctionnement, réglages, sécurité, entretien et enjeux des principaux équipements.">
      <FicheList fiches={MATERIEL} base="/encyclopedie/materiel" labels={MATERIEL_CATEGORY_LABELS} />
    </PageShell>
  );
}
