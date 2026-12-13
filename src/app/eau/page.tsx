import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { EAU_ARTICLE } from "@/content/articles/savoirs";

export const metadata = { title: "Eau et ressources" };

export default function Page() {
  return (
    <PageShell sectionId="eau" intro={EAU_ARTICLE.intro}>
      <ArticleBody article={EAU_ARTICLE} />
    </PageShell>
  );
}
