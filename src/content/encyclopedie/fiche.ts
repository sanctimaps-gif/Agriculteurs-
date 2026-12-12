import type { ContentLevel, EditorialStatus, SourceRef } from "@/lib/types";

/** Fiche générique (élevage, matériel) : rubriques titrées, chacune visible à certains niveaux. */
export interface FicheSection {
  key: string;
  label: string;
  levels: ContentLevel[];
  text: string;
}

export interface Fiche {
  slug: string;
  name: string;
  subtitle?: string;
  category: string;
  status: EditorialStatus;
  summary: string;
  sections: FicheSection[];
  related?: { href: string; label: string }[];
  sources: SourceRef[];
}

export const ALL_LEVELS: ContentLevel[] = ["decouverte", "approfondissement", "scientifique", "professionnel"];
