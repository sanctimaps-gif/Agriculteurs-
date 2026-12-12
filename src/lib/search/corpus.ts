import type { SourceRef } from "@/lib/types";
import { Bm25Index, chunkText } from "./bm25";
import { getContentDocuments } from "@/content/registry";

/**
 * Corpus documentaire AgriTerre : toutes les fiches et pages structurées
 * sont converties en documents, découpés en passages et indexés (BM25).
 * C'est la « bibliothèque » consultée par l'outil recherche_agriterre des assistants.
 */

export interface CorpusDocument {
  id: string;
  title: string;
  url: string;
  kind: string; // "culture", "elevage", "institution", "metier", "source", …
  sections: string[]; // rubriques auxquelles le document appartient
  text: string;
  sources: SourceRef[];
  updatedAt?: string;
}

export interface ChunkMeta {
  docId: string;
  url: string;
  kind: string;
  sections: string[];
  sources: SourceRef[];
  chunkIndex: number;
}

let index: Bm25Index<ChunkMeta> | null = null;
let docs: CorpusDocument[] | null = null;

export function getCorpus(): CorpusDocument[] {
  if (!docs) docs = getContentDocuments();
  return docs;
}

export function getIndex(): Bm25Index<ChunkMeta> {
  if (index) return index;
  const idx = new Bm25Index<ChunkMeta>();
  for (const d of getCorpus()) {
    chunkText(d.text).forEach((chunk, i) => {
      idx.add({
        id: `${d.id}#${i}`,
        title: d.title,
        text: chunk,
        meta: { docId: d.id, url: d.url, kind: d.kind, sections: d.sections, sources: d.sources, chunkIndex: i },
      });
    });
  }
  index = idx;
  return idx;
}

export interface Passage {
  docId: string;
  title: string;
  url: string;
  kind: string;
  sections: string[];
  text: string;
  score: number;
  sources: SourceRef[];
}

/** Recherche de passages, éventuellement restreinte à des rubriques. */
export function searchPassages(query: string, opts: { sections?: string[]; limit?: number } = {}): Passage[] {
  const allowed = opts.sections && opts.sections.length ? new Set(opts.sections) : null;
  const hits = getIndex().search(query, {
    limit: opts.limit ?? 6,
    filter: allowed ? (d) => d.meta.sections.some((s) => allowed.has(s)) : undefined,
  });
  return hits.map((h) => ({
    docId: h.doc.meta.docId,
    title: h.doc.title,
    url: h.doc.meta.url,
    kind: h.doc.meta.kind,
    sections: h.doc.meta.sections,
    text: h.doc.text,
    score: Math.round(h.score * 100) / 100,
    sources: h.doc.meta.sources,
  }));
}

/** Recherche globale : un résultat par document. */
export function searchDocuments(query: string, limit = 20): (CorpusDocument & { score: number; excerpt: string })[] {
  const hits = getIndex().search(query, { limit: limit * 4 });
  const seen = new Map<string, { score: number; excerpt: string }>();
  for (const h of hits) {
    if (!seen.has(h.doc.meta.docId)) seen.set(h.doc.meta.docId, { score: h.score, excerpt: h.doc.text.slice(0, 260) });
  }
  const byId = new Map(getCorpus().map((d) => [d.id, d]));
  return [...seen.entries()]
    .slice(0, limit)
    .map(([id, v]) => ({ ...byId.get(id)!, score: v.score, excerpt: v.excerpt }));
}
