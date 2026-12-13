import type { SourceRef } from "@/lib/types";

/** Bloc d'article : un titre, un corps en Markdown sûr, et la nature de l'information. */
export interface ArticleBlock {
  id: string;
  heading: string;
  body: string;
  /** fait établi / cadre juridique / débat (positions multiples) / proposition non adoptée */
  nature?: "fait" | "juridique" | "debat" | "proposition";
}

export interface Article {
  id: string;
  sectionId: string;
  title: string;
  url: string;
  intro?: string;
  blocks: ArticleBlock[];
  sources: SourceRef[];
  verifiedAt?: string;
}

export const NATURE_LABELS: Record<NonNullable<ArticleBlock["nature"]>, string> = {
  fait: "Connaissance établie",
  juridique: "Cadre juridique",
  debat: "Sujet débattu",
  proposition: "Proposition — non adoptée",
};
