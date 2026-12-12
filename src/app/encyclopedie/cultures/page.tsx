import { PageShell } from "@/components/layout/PageShell";
import { Card } from "@/components/ui/bits";
import { EditorialBadge } from "@/components/encyclopedie/FicheMeta";
import { ALL_CROPS } from "@/content/encyclopedie/cultures";
import { CROP_CATEGORY_LABELS, type Crop } from "@/content/encyclopedie/schema";

export const metadata = { title: "Cultures végétales" };

export default function Page() {
  const cats = Object.keys(CROP_CATEGORY_LABELS) as Crop["category"][];
  return (
    <PageShell
      sectionId="cultures"
      breadcrumbs={[{ label: "Encyclopédie", href: "/encyclopedie" }, { label: "Cultures" }]}
      intro="Chaque fiche couvre jusqu'à 23 rubriques : origine, climat, sol, eau, cycle, calendrier, maladies, ravageurs, rotation, récolte, transformation, débouchés, environnement, réglementation…"
    >
      {cats.map((cat) => {
        const list = ALL_CROPS.filter((c) => c.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} className="mb-10" aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="text-2xl">{CROP_CATEGORY_LABELS[cat]}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => (
                <Card key={c.slug} href={`/encyclopedie/cultures/${c.slug}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg">{c.name}</h3>
                    <EditorialBadge status={c.status} />
                  </div>
                  <p className="text-xs italic text-ardoise/70">{c.scientificName}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-ardoise/80">{c.summary}</p>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </PageShell>
  );
}
