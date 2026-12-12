import { PageShell } from "@/components/layout/PageShell";
import { FicheList } from "@/components/encyclopedie/FicheList";
import { ELEVAGE, ELEVAGE_CATEGORY_LABELS } from "@/content/encyclopedie/elevage";

export const metadata = { title: "Élevage" };

export default function Page() {
  return (
    <PageShell sectionId="elevage" breadcrumbs={[{ label: "Encyclopédie", href: "/encyclopedie" }, { label: "Élevage" }]} intro="Espèces, races, alimentation, santé, bien-être animal, filières et réglementation.">
      <FicheList fiches={ELEVAGE} base="/encyclopedie/elevage" labels={ELEVAGE_CATEGORY_LABELS} />
    </PageShell>
  );
}
