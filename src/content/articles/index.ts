import type { CorpusDocument } from "@/lib/search/corpus";
import type { Article } from "./types";
import { FRANCE_ARTICLE, REGIONS, FRANCE_TIMELINE } from "./france";
import { EUROPE_ARTICLE, MONDE_ARTICLE, COUNTRIES, INTERNATIONAL_ORGS } from "./europe-monde";
import { INSTITUTIONS, INSTITUTIONS_ARTICLE, ORGANISATIONS, ORGANISATIONS_ARTICLE, REVENDICATIONS_ARTICLE } from "./acteurs";
import { OGM_ARTICLE, BIO_CONV_ARTICLE, SYSTEMES_ARTICLE } from "./comparatifs";
import { BIO_ARTICLE, CONVERSION_STEPS } from "./bio";
import { SOLS_ARTICLE, EAU_ARTICLE, ENVIRONNEMENT_ARTICLE, SCIENCES_ARTICLE, ALIMENTATION_ARTICLE, REGLEMENTATION_ARTICLE } from "./savoirs";
import { METIERS, DIPLOMES, ORIENTATION_SOURCES } from "@/content/orientation";
import { ref } from "@/content/encyclopedie/schema";
import { getSource } from "@/content/sources";

/** Registre de tous les articles thématiques (alimenté par les lots successifs). */
export const ARTICLES: Article[] = [FRANCE_ARTICLE, EUROPE_ARTICLE, MONDE_ARTICLE, INSTITUTIONS_ARTICLE, ORGANISATIONS_ARTICLE, REVENDICATIONS_ARTICLE, OGM_ARTICLE, BIO_CONV_ARTICLE, SYSTEMES_ARTICLE, BIO_ARTICLE, SOLS_ARTICLE, EAU_ARTICLE, ENVIRONNEMENT_ARTICLE, SCIENCES_ARTICLE, ALIMENTATION_ARTICLE, REGLEMENTATION_ARTICLE];

export function registerArticles(...a: Article[]) {
  ARTICLES.push(...a);
}

export function getArticle(id: string) {
  return ARTICLES.find((a) => a.id === id);
}

export function articleDocuments(): CorpusDocument[] {
  return ARTICLES.flatMap((a) =>
    a.blocks.map((b) => ({
      id: `article:${a.id}:${b.id}`,
      title: `${a.title} — ${b.heading}`,
      url: `${a.url}#${b.id}`,
      kind: "theme",
      sections: [a.sectionId],
      text: b.body.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
      sources: a.sources,
    })),
  );
}

export function acteursDocuments(): CorpusDocument[] {
  const inst = INSTITUTIONS.map((i) => {
    const s = getSource(i.sourceId)!;
    return {
      id: `institution:${i.sourceId}`,
      title: `${s.name} (${i.acronym})`,
      url: `/institutions#${i.sourceId}`,
      kind: "institution",
      sections: ["institutions", "france", "europe"],
      text: `${s.name}. Statut : ${i.statut}.${i.tutelle ? ` Tutelle : ${i.tutelle}.` : ""} Missions : ${i.missions} Site officiel : ${s.url}`,
      sources: [ref(i.sourceId)],
    };
  });
  const orgs = ORGANISATIONS.map((o) => ({
    id: `organisation:${o.sourceId}`,
    title: o.name,
    url: `/organisations#${o.sourceId}`,
    kind: "organisation",
    sections: ["organisations", "revendications"],
    text: `${o.name}. ${o.presentation} Ses positions sont publiées sur son site officiel : ${getSource(o.sourceId)?.url}. AgriTerre n'attribue aucune position sans déclaration publique sourcée.`,
    sources: [ref(o.sourceId)],
  }));
  const regions = REGIONS.map((r) => ({
    id: `region:${r.slug}`,
    title: `Agriculture en ${r.name}`,
    url: `/france#region-${r.slug}`,
    kind: "theme",
    sections: ["france", "carte"],
    text: `${r.name} (${r.type === "outre-mer" ? "outre-mer" : "métropole"}) : ${r.productions} Chiffres régionaux : Agreste et DRAAF.`,
    sources: [ref("agreste"), ref("draaf")],
  }));
  const timeline: CorpusDocument = {
    id: "france:frise",
    title: "Histoire de l'agriculture française et de la PAC — frise",
    url: "/france#histoire",
    kind: "theme",
    sections: ["france", "europe", "institutions"],
    text: FRANCE_TIMELINE.map((e) => `${e.year} — ${e.title} : ${e.text}`).join("\n"),
    sources: [ref("legifrance"), ref("ec-agri")],
  };
  const pays = COUNTRIES.map((c) => ({
    id: `pays:${c.iso3}`,
    title: `Agriculture : ${c.name}`,
    url: `/monde/${c.iso3.toLowerCase()}`,
    kind: "pays",
    sections: ["monde", "chiffres"],
    text: `${c.name} (${c.continent}). ${c.summary} Indicateurs en direct : Banque mondiale.`,
    sources: [ref("worldbank-data"), ref("faostat")],
  }));
  const oi = INTERNATIONAL_ORGS.map((o) => ({
    id: `oi:${o.sourceId}`,
    title: `${o.acronym} — organisation internationale`,
    url: `/monde#organisations`,
    kind: "institution",
    sections: ["monde", "institutions"],
    text: `${getSource(o.sourceId)?.name} (${o.acronym}) : ${o.role}`,
    sources: [ref(o.sourceId)],
  }));
  const metiers = METIERS.map((m) => ({
    id: `metier:${m.slug}`,
    title: `Métier : ${m.name}`,
    url: `/orientation#${m.slug}`,
    kind: "metier",
    sections: ["orientation"],
    text: `${m.name} (${m.famille}). ${m.description} Formations possibles : ${m.acces}`,
    sources: ORIENTATION_SOURCES,
  }));
  const diplomes = DIPLOMES.map((d) => ({
    id: `formation:${d.name}`,
    title: `Formation : ${d.name}`,
    url: "/orientation",
    kind: "formation",
    sections: ["orientation"],
    text: `${d.name} — ${d.niveau}, ${d.duree}. ${d.description}`,
    sources: ORIENTATION_SOURCES,
  }));
  const conversion: CorpusDocument = {
    id: "bio:conversion-etapes",
    title: "Les 10 étapes d'une conversion à l'agriculture biologique",
    url: "/bio",
    kind: "bio",
    sections: ["bio"],
    text: CONVERSION_STEPS.map((s, i) => `${i + 1}. ${s.title} : ${s.detail}`).join("\n"),
    sources: BIO_ARTICLE.sources,
  };
  return [...inst, ...orgs, ...regions, timeline, ...pays, ...oi, ...metiers, ...diplomes, conversion];
}
