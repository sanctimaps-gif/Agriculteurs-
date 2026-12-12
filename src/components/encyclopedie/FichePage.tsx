import { PageShell } from "@/components/layout/PageShell";
import { SourceList } from "@/components/ui/bits";
import { LevelView } from "./LevelView";
import { EditorialBadge, RelatedLinks } from "./FicheMeta";
import type { Fiche } from "@/content/encyclopedie/fiche";

export function FichePage({ fiche, sectionId, parent }: { fiche: Fiche; sectionId: string; parent: { label: string; href: string } }) {
  return (
    <PageShell
      sectionId={sectionId}
      title={fiche.name}
      breadcrumbs={[{ label: "Encyclopédie", href: "/encyclopedie" }, parent, { label: fiche.name }]}
    >
      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
        {fiche.subtitle && <span className="italic text-ardoise/80">{fiche.subtitle}</span>}
        <EditorialBadge status={fiche.status} />
      </div>
      <LevelView summary={fiche.summary} items={fiche.sections} />
      <RelatedLinks links={fiche.related} />
      <SourceList sources={fiche.sources} />
    </PageShell>
  );
}
