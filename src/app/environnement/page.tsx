import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ENVIRONNEMENT_ARTICLE } from "@/content/articles/savoirs";

export const metadata = { title: "Agroécologie et environnement" };

export default function Page() {
  return (
    <PageShell sectionId="environnement" intro={ENVIRONNEMENT_ARTICLE.intro}>
      <ArticleBody article={ENVIRONNEMENT_ARTICLE} />
    </PageShell>
  );
}
