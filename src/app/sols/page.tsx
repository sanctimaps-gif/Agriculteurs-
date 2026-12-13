import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { SOLS_ARTICLE } from "@/content/articles/savoirs";

export const metadata = { title: "Sols et agronomie" };

export default function Page() {
  return (
    <PageShell sectionId="sols" intro={SOLS_ARTICLE.intro}>
      <ArticleBody article={SOLS_ARTICLE} />
    </PageShell>
  );
}
