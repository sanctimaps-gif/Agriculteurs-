import type { CorpusDocument } from "@/lib/search/corpus";
import { SECTIONS } from "./sections";
import { SOURCES, SOURCE_LEVEL_LABELS, CATEGORY_LABELS } from "./sources";
import { contentProviders } from "./providers";

/**
 * Point d'entrée unique : chaque module de contenu expose ses documents ici.
 * Ajouter un module = ajouter sa fonction `toDocuments()` à la liste.
 */
type Provider = () => CorpusDocument[];

const providers: Provider[] = [];

export function registerProvider(p: Provider) {
  providers.push(p);
}

function coreDocuments(): CorpusDocument[] {
  const sectionDocs: CorpusDocument[] = SECTIONS.map((s) => ({
    id: `rubrique:${s.id}`,
    title: `Rubrique « ${s.title} »`,
    url: s.path,
    kind: "rubrique",
    sections: [s.id, "accueil", "assistants"],
    text: `${s.title}. ${s.description}\n\nCe que l'assistant de cette rubrique sait faire : ${s.aiFocus}\n\nExemples de questions : ${s.suggestions.join(" ; ")}`,
    sources: [],
  }));
  const sourceDocs: CorpusDocument[] = SOURCES.map((src) => ({
    id: `source:${src.id}`,
    title: `Source : ${src.name}`,
    url: `/bibliotheque/sources#${src.id}`,
    kind: "source",
    sections: ["bibliotheque", "admin", ...src.sections],
    text: `${src.name} (${src.organisation}). Catégorie : ${CATEGORY_LABELS[src.category]}. Niveau ${src.level} — ${SOURCE_LEVEL_LABELS[src.level]}. Types de publications : ${src.publicationTypes.join(", ")}. Site officiel : ${src.url}. Fréquence d'actualisation : ${src.updateFrequency}. Licence : ${src.licence}.${src.note ? " Note : " + src.note : ""}`,
    sources: [{ sourceId: src.id, title: src.name, url: src.url, publisher: src.organisation }],
  }));
  return [...sectionDocs, ...sourceDocs];
}

export function getContentDocuments(): CorpusDocument[] {
  return [...coreDocuments(), ...contentProviders.flatMap((p) => p()), ...providers.flatMap((p) => p())];
}
