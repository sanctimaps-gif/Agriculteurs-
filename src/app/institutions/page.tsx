import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { Badge } from "@/components/ui/bits";
import { INSTITUTIONS, INSTITUTIONS_ARTICLE } from "@/content/articles/acteurs";
import { getSource } from "@/content/sources";

export const metadata = { title: "Institutions et politiques" };

const LEVEL = { national: "National", regional: "Régional", europeen: "Européen" } as const;

export default function Page() {
  return (
    <PageShell sectionId="institutions" intro="Qui décide, qui applique, qui conseille : statuts juridiques et missions des institutions agricoles.">
      <ArticleBody article={INSTITUTIONS_ARTICLE} toc={false} />
      <h2 className="mt-12 text-2xl">Annuaire des institutions</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {INSTITUTIONS.map((i) => {
          const s = getSource(i.sourceId)!;
          return (
            <article key={i.sourceId} id={i.sourceId} className="scroll-mt-24 rounded-xl border border-beige bg-white p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg">{i.acronym}</h3>
                <Badge tone={i.level === "europeen" ? "beige" : "vert"}>{LEVEL[i.level]}</Badge>
              </div>
              <p className="text-sm text-ardoise/80">{s.name}</p>
              <dl className="mt-2 space-y-1 text-sm">
                <div><dt className="inline font-semibold">Statut : </dt><dd className="inline">{i.statut}</dd></div>
                {i.tutelle && <div><dt className="inline font-semibold">Tutelle : </dt><dd className="inline">{i.tutelle}</dd></div>}
                <div><dt className="inline font-semibold">Missions : </dt><dd className="inline">{i.missions}</dd></div>
              </dl>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-agri underline">Site officiel</a>
            </article>
          );
        })}
      </div>
    </PageShell>
  );
}
