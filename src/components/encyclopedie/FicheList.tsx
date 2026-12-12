import { Card } from "@/components/ui/bits";
import type { Fiche } from "@/content/encyclopedie/fiche";

export function FicheList({ fiches, base, labels }: { fiches: Fiche[]; base: string; labels: Record<string, string> }) {
  return (
    <>
      {Object.entries(labels).map(([cat, label]) => {
        const list = fiches.filter((f) => f.category === cat);
        if (!list.length) return null;
        return (
          <section key={cat} className="mb-10" aria-labelledby={`cat-${cat}`}>
            <h2 id={`cat-${cat}`} className="text-2xl">{label}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((f) => (
                <Card key={f.slug} href={`${base}/${f.slug}`}>
                  <h3 className="text-lg">{f.name}</h3>
                  {f.subtitle && <p className="text-xs text-ardoise/70">{f.subtitle}</p>}
                  <p className="mt-2 line-clamp-3 text-sm text-ardoise/80">{f.summary}</p>
                </Card>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
