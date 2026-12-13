import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { REVENDICATIONS_ARTICLE } from "@/content/articles/acteurs";

export const metadata = { title: "Revendications et débats" };

export default function Page() {
  return (
    <PageShell sectionId="revendications" intro="Revendications des organisations, réponses publiques et statut des textes — uniquement à partir de sources primaires.">
      <ArticleBody article={REVENDICATIONS_ARTICLE} />
    </PageShell>
  );
}
