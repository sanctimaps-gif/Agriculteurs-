import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ALIMENTATION_ARTICLE } from "@/content/articles/savoirs";

export const metadata = { title: "Alimentation et filières" };

export default function Page() {
  return (
    <PageShell sectionId="alimentation" intro={ALIMENTATION_ARTICLE.intro}>
      <ArticleBody article={ALIMENTATION_ARTICLE} />
    </PageShell>
  );
}
