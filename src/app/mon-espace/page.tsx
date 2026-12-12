import { PageShell } from "@/components/layout/PageShell";
import { MySpace } from "@/components/home/MySpace";

export const metadata = { title: "Mon espace" };

export default function Page() {
  return (
    <PageShell sectionId="accueil" title="Mon espace" breadcrumbs={[{ label: "Mon espace" }]} noFavorite
      intro="Favoris, historique, centres d'intérêt et notifications. Ces données restent sur cet appareil.">
      <MySpace />
    </PageShell>
  );
}
