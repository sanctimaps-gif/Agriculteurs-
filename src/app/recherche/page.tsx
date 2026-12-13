import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { SearchResults } from "@/components/search/SearchResults";

export const metadata = { title: "Recherche" };

export default function SearchPage() {
  return (
    <PageShell sectionId="bibliotheque" title="Recherche globale" breadcrumbs={[{ label: "Recherche" }]} noFavorite>
      <Suspense fallback={<p>Chargement…</p>}>
        <SearchResults />
      </Suspense>
    </PageShell>
  );
}
