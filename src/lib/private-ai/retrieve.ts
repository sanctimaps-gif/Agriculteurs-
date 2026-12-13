import { Bm25Index, chunkText, tokenize } from "@/lib/search/bm25";
import type { PrivateDocument, PrivatePassage } from "./types";

/** Découpe les documents en passages citables (environ 1 200 caractères, sans franchir une page). */
export function toPassages(docs: PrivateDocument[]): PrivatePassage[] {
  const out: PrivatePassage[] = [];
  for (const d of docs) {
    const paged = d.pages.length > 1;
    d.pages.forEach((pageText, pi) => {
      chunkText(pageText.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n")).forEach((chunk, ci) => {
        // Les pages de PDF arrivent souvent sans paragraphes : on recoupe les blocs trop longs.
        for (let i = 0; i < chunk.length; i += 1800) {
          out.push({ id: `${d.id}:${pi}:${ci}:${i}`, docId: d.id, docName: d.name, page: paged ? pi + 1 : null, text: chunk.slice(i, i + 1800) });
        }
      });
    });
  }
  return out;
}

export function buildIndex(passages: PrivatePassage[]): Bm25Index<PrivatePassage> {
  const idx = new Bm25Index<PrivatePassage>();
  for (const p of passages) idx.add({ id: p.id, title: p.docName, text: p.text, meta: p });
  return idx;
}

/** Passages les plus pertinents pour la question (recherche plein texte locale, aucune connexion). */
export function retrieve(idx: Bm25Index<PrivatePassage>, question: string, limit = 8): { passage: PrivatePassage; score: number }[] {
  return idx.search(question, { limit }).map((h) => ({ passage: h.doc.meta, score: h.score }));
}

export const passageLabel = (p: PrivatePassage) => (p.page ? `${p.docName}, p. ${p.page}` : p.docName);

/**
 * Réponse « hors ligne » : sans IA générative, on restitue les phrases des passages
 * qui contiennent les termes de la question, mot pour mot, avec leur référence.
 */
export function extractiveAnswer(question: string, hits: { passage: PrivatePassage }[], maxSentences = 6): string {
  const terms = new Set(tokenize(question));
  if (hits.length === 0 || terms.size === 0) {
    return "Je ne trouve rien sur ce sujet dans les documents fournis à cet assistant.";
  }
  const scored: { s: string; ref: number; score: number; order: number }[] = [];
  hits.forEach((h, ref) => {
    const sentences = h.passage.text.replace(/\s+/g, " ").split(/(?<=[.!?;])\s+(?=[A-ZÀ-ÖØ-Þ0-9«"(])/);
    sentences.forEach((s, order) => {
      const toks = new Set(tokenize(s));
      let score = 0;
      for (const t of terms) if (toks.has(t)) score++;
      if (score > 0 && s.length > 25) scored.push({ s: s.trim(), ref, score: score / Math.sqrt(1 + toks.size / 25), order });
    });
  });
  if (scored.length === 0) return "Je ne trouve rien sur ce sujet dans les documents fournis à cet assistant.";
  const best = scored.sort((a, b) => b.score - a.score).slice(0, maxSentences).sort((a, b) => a.ref - b.ref || a.order - b.order);
  const lines = best.map((b) => `> « ${b.s.length > 600 ? `${b.s.slice(0, 600)}…` : b.s} »\n>\n> — *${passageLabel(hits[b.ref].passage)}*`);
  return `**Extraits de vos documents** (mode hors ligne : citations exactes, sans reformulation par une IA) :\n\n${lines.join("\n\n")}`;
}
