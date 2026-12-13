import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { SCIENCES_ARTICLE } from "@/content/articles/savoirs";

export const metadata = { title: "Sciences et recherche" };

export default function Page() {
  return (
    <PageShell sectionId="sciences" intro={SCIENCES_ARTICLE.intro}>
      <ArticleBody article={SCIENCES_ARTICLE} />
    </PageShell>
  );
}
