import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { Badge } from "@/components/ui/bits";
import { FRANCE_ARTICLE, FRANCE_TIMELINE, REGIONS } from "@/content/articles/france";
import { getSource } from "@/content/sources";

export const metadata = { title: "Agriculture française" };

export default function Page() {
  return (
    <PageShell sectionId="france" intro="Régions, histoire, modèles agricoles et grands enjeux de l'agriculture française.">
      <ArticleBody article={FRANCE_ARTICLE} toc={false} />

      <section id="regions" aria-labelledby="h-regions" className="mt-12 scroll-mt-24">
        <h2 id="h-regions" className="text-2xl">Les régions agricoles</h2>
        <p className="mt-1 text-sm text-ardoise/80">Spécialisations principales (description qualitative). Chiffres régionaux : mémentos Agreste et sites des DRAAF.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {REGIONS.map((r) => (
            <article key={r.slug} id={`region-${r.slug}`} className="scroll-mt-24 rounded-xl border border-beige bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg">{r.name}</h3>
                {r.type === "outre-mer" && <Badge tone="terre">Outre-mer</Badge>}
              </div>
              <p className="mt-1 text-sm">{r.productions}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="histoire" aria-labelledby="h-histoire" className="mt-12 scroll-mt-24">
        <h2 id="h-histoire" className="text-2xl">Frise historique</h2>
        <ol className="mt-4 border-l-2 border-agri pl-6">
          {FRANCE_TIMELINE.map((e, i) => {
            const s = getSource(e.sourceId);
            return (
              <li key={i} className="relative mb-6">
                <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-agri bg-creme" aria-hidden />
                <p className="text-sm font-semibold text-terre">{e.year} · <span className="font-normal">{e.scope === "europe" ? "Union européenne" : "France"}</span></p>
                <h3 className="text-lg">{e.title}</h3>
                <p className="text-sm">{e.text}</p>
                {s && <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-agri underline">Source : {s.name}</a>}
              </li>
            );
          })}
        </ol>
      </section>
    </PageShell>
  );
}
