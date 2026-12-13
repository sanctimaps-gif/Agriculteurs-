import { Markdown } from "@/components/ui/Markdown";
import { Badge, SourceList } from "@/components/ui/bits";
import { NATURE_LABELS, type Article } from "@/content/articles/types";

/** Corps d'un article : sommaire, blocs typés (fait / juridique / débat / proposition), sources. */
export function ArticleBody({ article, toc = true }: { article: Article; toc?: boolean }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_16rem]">
      <div className="min-w-0 space-y-8">
        {article.blocks.map((b) => (
          <section key={b.id} id={b.id} aria-labelledby={`h-${b.id}`} className="scroll-mt-24">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id={`h-${b.id}`} className="text-2xl">{b.heading}</h2>
              {b.nature && b.nature !== "fait" && (
                <Badge tone={b.nature === "proposition" ? "terre" : b.nature === "debat" ? "beige" : "vert"}>{NATURE_LABELS[b.nature]}</Badge>
              )}
            </div>
            <Markdown text={b.body} className="prose-agri mt-2" />
          </section>
        ))}
        <SourceList sources={article.sources} verifiedAt={article.verifiedAt} />
      </div>
      {toc && article.blocks.length > 2 && (
        <nav aria-label="Sommaire" className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-beige bg-white p-4 text-sm">
            <p className="mb-2 font-semibold text-foret">Sommaire</p>
            <ul className="space-y-1">
              {article.blocks.map((b) => (
                <li key={b.id}><a href={`#${b.id}`} className="hover:underline">{b.heading}</a></li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </div>
  );
}
