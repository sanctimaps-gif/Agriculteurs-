"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/bits";
import { GlobalSearchBox } from "@/components/ui/GlobalSearchBox";
import { STATIC_DEMO, withBase } from "@/lib/runtime";

const KIND_LABELS: Record<string, string> = {
  rubrique: "Rubrique", source: "Source", culture: "Culture", elevage: "Élevage", materiel: "Matériel",
  institution: "Institution", organisation: "Organisation", metier: "Métier", formation: "Formation",
  pays: "Pays", reglementation: "Réglementation", theme: "Thème", bio: "AgriBio", page: "Page",
};

interface Result { id: string; title: string; url: string; kind: string; excerpt: string }

/** Résultats de recherche : API serveur, ou index local en démonstration statique. */
export function SearchResults() {
  const q = useSearchParams().get("q")?.slice(0, 200) ?? "";
  const [state, setState] = useState<{ q: string; results: Result[] } | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) return;
    let cancelled = false;
    (async () => {
      let results: Result[] = [];
      if (STATIC_DEMO) {
        const { searchDocuments } = await import("@/lib/search/corpus");
        results = searchDocuments(q, 30).map((d) => ({ id: d.id, title: d.title, url: d.url, kind: d.kind, excerpt: d.excerpt }));
      } else {
        const res = await fetch(withBase(`/api/search?q=${encodeURIComponent(q)}`));
        results = res.ok ? (await res.json()).results : [];
      }
      if (!cancelled) setState({ q, results });
    })().catch(() => {
      if (!cancelled) setState({ q, results: [] });
    });
    return () => {
      cancelled = true;
    };
  }, [q]);

  const loading = q.trim().length >= 2 && state?.q !== q;
  const results = state?.q === q ? state.results : [];
  return (
    <>
      <GlobalSearchBox key={q} initial={q} />
      {q && (
        <p className="mt-6 text-sm text-ardoise/80" role="status">
          {loading ? "Recherche…" : `${results.length} résultat${results.length > 1 ? "s" : ""} pour « ${q} »`}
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
      {q && !loading && results.length === 0 && <p className="mt-4">Aucun résultat. Essayez d&apos;autres mots-clés ou posez la question à l&apos;assistant IA.</p>}
    </>
  );
}
