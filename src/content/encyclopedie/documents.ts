import type { CorpusDocument } from "@/lib/search/corpus";
import { ALL_CROPS } from "./cultures";
import { CROP_FIELDS, CROP_CATEGORY_LABELS } from "./schema";
import { ELEVAGE } from "./elevage";
import { MATERIEL } from "./materiel";
import type { Fiche } from "./fiche";

export function cropDocuments(): CorpusDocument[] {
  return ALL_CROPS.map((c) => ({
    id: `culture:${c.slug}`,
    title: `${c.name} (${c.scientificName})`,
    url: `/encyclopedie/cultures/${c.slug}`,
    kind: "culture",
    sections: ["encyclopedie", "cultures"],
    text: [
      `${c.name} — ${c.scientificName}, famille des ${c.family}. Catégorie : ${CROP_CATEGORY_LABELS[c.category]}.`,
      c.summary,
      ...CROP_FIELDS.filter((f) => c.fields[f.key]).map((f) => `${f.label} : ${c.fields[f.key]}`),
    ].join("\n\n"),
    sources: c.sources,
  }));
}

function ficheDocs(list: Fiche[], kind: string, base: string, sections: string[]): CorpusDocument[] {
  return list.map((f) => ({
    id: `${kind}:${f.slug}`,
    title: f.subtitle ? `${f.name} — ${f.subtitle}` : f.name,
    url: `${base}/${f.slug}`,
    kind,
    sections,
    text: [f.summary, ...f.sections.map((s) => `${s.label} : ${s.text}`)].join("\n\n"),
    sources: f.sources,
  }));
}

export const elevageDocuments = () => ficheDocs(ELEVAGE, "elevage", "/encyclopedie/elevage", ["encyclopedie", "elevage"]);
export const materielDocuments = () => ficheDocs(MATERIEL, "materiel", "/encyclopedie/materiel", ["encyclopedie", "materiel"]);
