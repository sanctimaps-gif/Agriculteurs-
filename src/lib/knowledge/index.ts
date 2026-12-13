import INDEX from "@/generated/connaissances/index.json";
import type { PrivatePassage } from "@/lib/knowledge/types";
import { PERSONAS } from "@/lib/ai/personas";

/**
 * Collections documentaires fournies par le propriétaire du site (dossier connaissances/).
 * Lecture seule : rien n'est modifiable depuis le site.
 */
export type KnowledgeMode = "documents_uniquement" | "documents_en_priorite";

export interface KnowledgeDocument {
  id: string;
  file: string;
  titre: string;
  editeur: string | null;
  date: string | null;
  url: string | null;
  pages: number;
  taille: number;
}

export interface KnowledgeCollection {
  id: string;
  nom: string | null;
  description: string | null;
  consignes: string | null;
  mode: KnowledgeMode;
  documents: KnowledgeDocument[];
  passages: number;
}

export const COLLECTIONS = INDEX as KnowledgeCollection[];

export function getCollection(id: string): KnowledgeCollection | undefined {
  return COLLECTIONS.find((c) => c.id === id);
}

export function collectionName(c: KnowledgeCollection): string {
  return c.nom ?? PERSONAS.find((p) => p.id === c.id)?.name ?? c.id;
}

export const filledCollections = () => COLLECTIONS.filter((c) => c.passages > 0);

type RawPassage = { id: string; docId: string; titre: string; page: number | null; text: string };
export const toPrivate = (p: RawPassage): PrivatePassage => ({ id: p.id, docId: p.docId, docName: p.titre, page: p.page, text: p.text });

/** Côté serveur : charge les passages d'une collection (fichiers générés, inclus dans le paquet serveur). */
export async function loadPassagesServer(id: string): Promise<PrivatePassage[]> {
  const { LOADERS } = await import("@/generated/connaissances/loaders");
  const load = LOADERS[id];
  if (!load) return [];
  return (await load()).default.passages.map(toPrivate);
}
