import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { Callout, SourceList } from "@/components/ui/bits";
import { LevelView } from "@/components/encyclopedie/LevelView";
import { EditorialBadge, RelatedLinks } from "@/components/encyclopedie/FicheMeta";
import { ALL_CROPS, getCrop } from "@/content/encyclopedie/cultures";
import { CROP_CATEGORY_LABELS, CROP_FIELDS } from "@/content/encyclopedie/schema";

export function generateStaticParams() {
  return ALL_CROPS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const crop = getCrop((await params).slug);
  return { title: crop ? `${crop.name} — fiche culture` : "Culture introuvable", description: crop?.summary };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const crop = getCrop((await params).slug);
  if (!crop) notFound();
  const items = CROP_FIELDS.filter((f) => crop.fields[f.key]).map((f) => ({
    key: f.key,
    label: f.label,
    levels: [...f.levels],
    text: crop.fields[f.key] as string,
  }));
  return (
    <PageShell
      sectionId="cultures"
      title={crop.name}
      breadcrumbs={[
        { label: "Encyclopédie", href: "/encyclopedie" },
        { label: "Cultures", href: "/encyclopedie/cultures" },
        { label: crop.name },
      ]}
    >
      <dl className="mb-6 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
        <dt className="font-semibold">Nom scientifique</dt><dd className="italic">{crop.scientificName}</dd>
        <dt className="font-semibold">Famille</dt><dd>{crop.family}</dd>
        <dt className="font-semibold">Catégorie</dt><dd>{CROP_CATEGORY_LABELS[crop.category]}</dd>
        <dt className="font-semibold">Statut éditorial</dt><dd><EditorialBadge status={crop.status} /></dd>
      </dl>
      {crop.status !== "publie" && (
        <div className="mb-6">
          <Callout tone="warning" title="Fiche en rédaction">
            Seul le résumé est disponible. Les rubriques détaillées seront ajoutées après vérification. Consultez les sources ci-dessous ou posez votre question à l&apos;assistant de la rubrique.
          </Callout>
        </div>
      )}
      <LevelView summary={crop.summary} items={items} />
      <RelatedLinks links={crop.related} />
      <SourceList sources={crop.sources} verifiedAt={crop.verifiedAt} />
    </PageShell>
  );
}
