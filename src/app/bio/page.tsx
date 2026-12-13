import { PageShell } from "@/components/layout/PageShell";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ConversionChecklist } from "@/components/tools/ConversionChecklist";
import { Card } from "@/components/ui/bits";
import { BIO_ARTICLE } from "@/content/articles/bio";

export const metadata = { title: "AgriBio — Agriculture biologique" };

export default function Page() {
  return (
    <PageShell sectionId="bio" intro="Règles, logos, conversion, certification, aides et marché de l'agriculture biologique — avec AgriBio IA, l'assistant spécialisé de la rubrique.">
      <ArticleBody article={BIO_ARTICLE} />
      <div className="mt-10"><ConversionChecklist /></div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card href="/comparateurs/bio-conventionnel"><h2 className="text-lg">Bio et conventionnel : ce que disent les études</h2></Card>
        <Card href="/encyclopedie/materiel/desherbage-mecanique"><h2 className="text-lg">Le désherbage mécanique</h2></Card>
      </div>
    </PageShell>
  );
}
