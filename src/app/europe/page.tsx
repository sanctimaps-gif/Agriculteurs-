import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { EUROPE_ARTICLE } from "@/content/articles/europe-monde";

export const metadata = { title: "Agriculture européenne" };

export default function Page() {
  return (
    <PageShell sectionId="europe" intro="La politique agricole commune, le cadre réglementaire européen et les débats en cours, en distinguant toujours textes adoptés et propositions.">
      <ArticleBody article={EUROPE_ARTICLE} />
    </PageShell>
  );
}
