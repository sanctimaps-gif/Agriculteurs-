/**
 * Moteur de recherche plein texte (BM25) pour le français, sans dépendance.
 * Utilisé pour la recherche globale et comme moteur RAG local des assistants
 * lorsque PostgreSQL/pgvector n'est pas configuré.
 */

const STOPWORDS = new Set(
  "a au aux avec ce ces cet cette d dans de des du elle en et eux il ils je la le les leur leurs lui ma mais me meme mes moi mon ne nos notre nous on ou par pas pour qu que qui sa se ses son sur ta te tes toi ton tu un une vos votre vous c l n s t y j m est sont ete etre avoir a ont plus moins tres comme quoi quel quelle quels quelles dont si sans sous entre aussi tout tous toute toutes faut peut fait faire the of and to in is for on".split(" "),
);

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, " ");
}

/** Racinisation légère (suffixes pluriels et dérivations fréquentes). */
export function stem(word: string): string {
  let w = word;
  if (w.length > 5) w = w.replace(/(ements|ement|ations|ation|ateurs|ateur|ances|ance|ences|ence|ites|ite|iques|ique|ables|able|istes|iste)$/, "");
  if (w.length > 4) w = w.replace(/(aux)$/, "al");
  if (w.length > 3) w = w.replace(/(es|s|x|e)$/, "");
  return w;
}

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem)
    .filter((t) => t.length > 1);
}

export interface IndexedDoc<M = unknown> {
  id: string;
  text: string;
  title: string;
  meta: M;
}

export interface SearchHit<M> {
  doc: IndexedDoc<M>;
  score: number;
}

export class Bm25Index<M = unknown> {
  private docs: IndexedDoc<M>[] = [];
  private tf: Map<string, number>[] = [];
  private lengths: number[] = [];
  private df = new Map<string, number>();
  private avgLen = 0;
  constructor(private k1 = 1.4, private b = 0.75) {}

  add(doc: IndexedDoc<M>) {
    // Le titre compte double pour favoriser les correspondances de titre.
    const tokens = [...tokenize(doc.title), ...tokenize(doc.title), ...tokenize(doc.text)];
    const counts = new Map<string, number>();
    for (const t of tokens) counts.set(t, (counts.get(t) ?? 0) + 1);
    for (const t of counts.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
    this.docs.push(doc);
    this.tf.push(counts);
    this.lengths.push(tokens.length);
    this.avgLen = this.lengths.reduce((a, b) => a + b, 0) / this.lengths.length;
  }

  get size() {
    return this.docs.length;
  }

  search(query: string, opts: { limit?: number; filter?: (d: IndexedDoc<M>) => boolean } = {}): SearchHit<M>[] {
    const q = [...new Set(tokenize(query))];
    if (q.length === 0) return [];
    const N = this.docs.length;
    const hits: SearchHit<M>[] = [];
    for (let i = 0; i < N; i++) {
      const doc = this.docs[i];
      if (opts.filter && !opts.filter(doc)) continue;
      let score = 0;
      const tf = this.tf[i];
      for (const term of q) {
        const f = tf.get(term);
        if (!f) continue;
        const df = this.df.get(term) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
        score += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * this.lengths[i]) / this.avgLen)));
      }
      if (score > 0) hits.push({ doc, score });
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, opts.limit ?? 10);
  }
}

/** Découpe un texte en passages d'environ `size` caractères en respectant les paragraphes. */
export function chunkText(text: string, size = 1200): string[] {
  const paras = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let cur = "";
  for (const p of paras) {
    if (cur && cur.length + p.length > size) {
      chunks.push(cur);
      cur = "";
    }
    cur = cur ? `${cur}\n\n${p}` : p;
  }
  if (cur) chunks.push(cur);
  return chunks;
}
