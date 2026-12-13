import type { CorpusDocument } from "@/lib/search/corpus";
import { cropDocuments, elevageDocuments, materielDocuments } from "./encyclopedie/documents";
import { acteursDocuments, articleDocuments } from "./articles";

/** Liste des modules de contenu indexés dans la bibliothèque AgriTerre. */
export const contentProviders: (() => CorpusDocument[])[] = [cropDocuments, elevageDocuments, materielDocuments, articleDocuments, acteursDocuments];
