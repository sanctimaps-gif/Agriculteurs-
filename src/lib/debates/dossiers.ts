import { z } from "zod";
import { BIO_CONV_ARTICLE, OGM_ARTICLE } from "@/content/articles/comparatifs";
import type { Article } from "@/content/articles/types";
import type { SourceRef } from "@/lib/types";
import raw from "../../../contenus/debats-positions.json";

/** Les 18 parties d'un dossier de débat (cahier des charges, module 7). */
export const DEBATE_SECTIONS = [
  ["presentation", "Présentation du sujet"], ["definitions", "Définitions"], ["historique", "Contexte historique"], ["situation", "Situation actuelle"],
  ["science", "Questions scientifiques"], ["pos-institutions", "Positions des institutions"], ["pos-syndicats", "Positions des syndicats"], ["pos-ong", "Positions des ONG"],
  ["pos-chercheurs", "Positions des chercheurs"], ["pour", "Arguments favorables"], ["contre", "Arguments défavorables"], ["donnees", "Données disponibles"],
  ["consensus", "Points de consensus"], ["desaccords", "Points de désaccord"], ["incertitudes", "Incertitudes"], ["reglementation", "Réglementation applicable"],
  ["evolutions", "Évolutions récentes"], ["bibliographie", "Bibliographie"],
] as const;
export type DebateSectionKey = (typeof DEBATE_SECTIONS)[number][0];

export const ACTOR_TYPES = { institution: "Institution", syndicat: "Syndicat", ong: "ONG / association", chercheurs: "Chercheurs", interprofession: "Interprofession" } as const;
const POSITION_SECTION: Record<keyof typeof ACTOR_TYPES, DebateSectionKey> = { institution: "pos-institutions", syndicat: "pos-syndicats", ong: "pos-ong", chercheurs: "pos-chercheurs", interprofession: "pos-syndicats" };
export const positionSection = (t: keyof typeof ACTOR_TYPES) => POSITION_SECTION[t];

export interface DebateDossier {
  slug: string;
  title: string;
  themes: string[];
  summary: string;
  /** Parties rédigées (Markdown) ; une partie absente est affichée « à documenter ». */
  sections: Partial<Record<DebateSectionKey, { body: string; nature?: "fait" | "juridique" | "debat" | "proposition" }>>;
  bibliography: SourceRef[];
  sourceArticle: { title: string; url: string };
  verifiedAt?: string;
  quiz: { q: string; options: string[]; answer: number; explanation: string }[];
}

const block = (a: Article, id: string) => {
  const b = a.blocks.find((x) => x.id === id);
  if (!b) throw new Error(`Bloc ${id} absent de l'article ${a.id}`);
  return { body: b.body, nature: b.nature };
};
const merge = (a: Article, ids: string[]) => ({ body: ids.map((id) => `**${a.blocks.find((b) => b.id === id)?.heading}**\n\n${block(a, id).body}`).join("\n\n"), nature: block(a, ids[0]).nature });

/** Dossiers construits uniquement à partir d'articles AgriTerre déjà sourcés. */
export const DOSSIERS: DebateDossier[] = [
  {
    slug: "ogm-ngt",
    title: "OGM et nouvelles techniques génomiques",
    themes: ["OGM et organismes non génétiquement modifiés", "Nouvelles techniques génomiques"],
    summary: "Droit européen et français, synthèses scientifiques et points de débat sur les plantes génétiquement modifiées et l'édition du génome.",
    sections: {
      presentation: { body: OGM_ARTICLE.intro ?? "" },
      definitions: block(OGM_ARTICLE, "definitions"),
      science: block(OGM_ARTICLE, "science"),
      desaccords: block(OGM_ARTICLE, "debats"),
      reglementation: merge(OGM_ARTICLE, ["droit-ue", "droit-fr"]),
      evolutions: block(OGM_ARTICLE, "ngt"),
    },
    bibliography: OGM_ARTICLE.sources,
    sourceArticle: { title: OGM_ARTICLE.title, url: OGM_ARTICLE.url },
    verifiedAt: OGM_ARTICLE.verifiedAt,
    quiz: [
      { q: "La proposition de règlement européen sur les NGT de 2023 est-elle une loi en vigueur ?", options: ["Oui, depuis 2023", "Non : c'est une proposition qui suit la procédure législative", "Oui, mais seulement en France"], answer: 1, explanation: "Une proposition de la Commission n'est pas une règle applicable : il faut vérifier son adoption et sa publication au Journal officiel de l'UE." },
      { q: "Sur quoi portent les grandes synthèses scientifiques citées ?", options: ["Sur toutes les plantes futures", "Sur les cultures déjà commercialisées", "Uniquement sur les NGT"], answer: 1, explanation: "Elles ne préjugent pas des produits futurs, évalués au cas par cas." },
    ],
  },
  {
    slug: "bio-conventionnel",
    title: "Agriculture biologique et conventionnelle",
    themes: ["Agriculture biologique et conventionnelle", "Biodiversité"],
    summary: "Rendements, biodiversité, impacts environnementaux et rentabilité : ce que disent des méta-analyses publiées, et leurs limites.",
    sections: {
      presentation: { body: BIO_CONV_ARTICLE.intro ?? "" },
      science: merge(BIO_CONV_ARTICLE, ["rendements", "biodiversite", "synthese"]),
      desaccords: block(BIO_CONV_ARTICLE, "environnement"),
      incertitudes: block(BIO_CONV_ARTICLE, "limites"),
    },
    bibliography: BIO_CONV_ARTICLE.sources,
    sourceArticle: { title: BIO_CONV_ARTICLE.title, url: BIO_CONV_ARTICLE.url },
    verifiedAt: BIO_CONV_ARTICLE.verifiedAt,
    quiz: [
      { q: "Pourquoi la comparaison des impacts environnementaux dépend-elle de l'unité choisie ?", options: ["Parce que les rendements diffèrent : par hectare et par tonne, l'écart change", "Parce que les études sont fausses", "Ce n'est pas le cas"], answer: 0, explanation: "Avec des rendements plus faibles, un impact plus faible par hectare peut devenir comparable ou plus élevé par tonne produite." },
      { q: "La rentabilité de l'agriculture biologique est-elle garantie ?", options: ["Oui", "Non, elle dépend des primes de prix, des aides et du marché"], answer: 1, explanation: "Les études parlent de moyennes ; aucune rentabilité n'est garantie." },
    ],
  },
];

/** Thématiques prévues sans dossier rédigé (affichées comme « à venir »). */
export const PLANNED_THEMES = ["Élevage et environnement", "Agriculture intensive et extensive", "Irrigation", "Gestion de l'eau", "Pesticides", "Engrais", "Travail du sol", "Accords commerciaux", "Importations", "Souveraineté alimentaire", "Prix agricoles", "Revenus des agriculteurs", "Politique agricole commune", "Artificialisation des terres", "Méthanisation", "Agrivoltaïsme", "Bien-être animal"];

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const Position = z.object({
  id: z.string().regex(/^[a-z0-9-]{3,100}$/),
  dossier: z.string(),
  organisation: z.string().min(2).max(160),
  typeActeur: z.enum(Object.keys(ACTOR_TYPES) as [keyof typeof ACTOR_TYPES, ...(keyof typeof ACTOR_TYPES)[]]),
  date,
  documentTitre: z.string().min(3).max(300),
  documentUrl: z.string().url().refine((u) => u.startsWith("https://"), "Document original en https obligatoire"),
  resume: z.string().min(20).max(3000),
  arguments: z.array(z.string().max(500)).default([]),
  citationCourte: z.string().max(300).optional(),
  reponses: z.array(z.string()).default([]),
  verifieLe: date,
});
export type Position = z.infer<typeof Position>;

export const PositionsFile = z.object({ positions: z.array(Position) }).superRefine((f, ctx) => {
  const ids = new Set(f.positions.map((p) => p.id));
  f.positions.forEach((p, i) => {
    if (!DOSSIERS.some((d) => d.slug === p.dossier)) ctx.addIssue({ code: "custom", message: `Dossier inconnu : ${p.dossier}`, path: ["positions", i, "dossier"] });
    p.reponses.forEach((r) => { if (!ids.has(r)) ctx.addIssue({ code: "custom", message: `Réponse inconnue : ${r}`, path: ["positions", i, "reponses"] }); });
  });
});

export const POSITIONS: Position[] = PositionsFile.parse(raw).positions;
export const getDossier = (slug: string) => DOSSIERS.find((d) => d.slug === slug);
export const positionsFor = (slug: string) => POSITIONS.filter((p) => p.dossier === slug);
