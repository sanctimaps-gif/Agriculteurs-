import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { GlobalSearchBox } from "@/components/ui/GlobalSearchBox";
import { searchDocuments } from "@/lib/search/corpus";
import { Badge } from "@/components/ui/bits";

export const metadata = { title: "Recherche" };

const KIND_LABELS: Record<string, string> = {
  rubrique: "Rubrique", source: "Source", culture: "Culture", elevage: "Élevage", materiel: "Matériel",
  institution: "Institution", organisation: "Organisation", metier: "Métier", formation: "Formation",
  pays: "Pays", reglementation: "Réglementation", theme: "Thème", bio: "AgriBio", page: "Page",
};

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const results = q.trim().length >= 2 ? searchDocuments(q.slice(0, 200), 30) : [];
  return (
    <PageShell sectionId="bibliotheque" title="Recherche globale" breadcrumbs={[{ label: "Recherche" }]} noFavorite>
      <GlobalSearchBox initial={q} />
      {q && (
        <p className="mt-6 text-sm text-ardoise/80" role="status">
          {results.length} résultat{results.length > 1 ? "s" : ""} pour « {q} »
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {results.map((r) => (
          <li key={r.id} className="rounded-xl border border-beige bg-white p-4">
            <div className="flex items-center gap-2">
              <Badge>{KIND_LABELS[r.kind] ?? r.kind}</Badge>
              <Link href={r.url} className="font-semibold text-foret hover:underline">{r.title}</Link>
            </div>
            <p className="mt-1 text-sm text-ardoise/80">{r.excerpt}…</p>
          </li>
        ))}
      </ul>
      {q && results.length === 0 && <p className="mt-4">Aucun résultat. Essayez d&apos;autres mots-clés ou posez la question à l&apos;assistant IA.</p>}
    </PageShell>
  );
}
