import type { CorpusDocument } from "@/lib/search/corpus";

/** Liste des modules de contenu indexés dans la bibliothèque AgriTerre. */
export const contentProviders: (() => CorpusDocument[])[] = [];
