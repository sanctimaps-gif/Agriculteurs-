import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { REGLEMENTATION_ARTICLE } from "@/content/articles/savoirs";

export const metadata = { title: "Réglementation et aides" };

export default function Page() {
  return (
    <PageShell sectionId="reglementation" intro={REGLEMENTATION_ARTICLE.intro}>
      <ArticleBody article={REGLEMENTATION_ARTICLE} />
    </PageShell>
  );
}
