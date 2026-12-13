/**
 * Types centraux d'AgriTerre.
 * Toute donnée affichée doit pouvoir être reliée à une source (SourceRef).
 */

export type SourceLevel = 1 | 2 | 3 | 4 | 5;
/** 1 institutions/données officielles · 2 recherche · 3 org. professionnelles · 4 ONG/associations · 5 presse */

export type SourceStatus =
  | "verifie"
  | "a_verifier"
  | "ancien"
  | "incomplet"
  | "indisponible"
  | "conteste"
  | "archive";

export type AccessMethod = "api" | "open_data" | "rss" | "documents" | "web" | "import";

export type SourceCategory =
  | "institution_fr"
  | "recherche"
  | "syndicat"
  | "organisation_pro"
  | "ong"
  | "europe"
  | "international"
  | "recherche_environnement"
  | "bio"
  | "ogm"
  | "orientation"
  | "meteo_eau_sols"
  | "presse";

export interface Source {
  id: string;
  name: string;
  organisation: string;
  url: string;
  /** Domaine utilisé pour restreindre la recherche web des assistants */
  domain: string;
  category: SourceCategory;
  country: string; // code ISO ou "UE" / "INT"
  language: string; // "fr", "en", "multi"
  publicationTypes: string[];
  level: SourceLevel;
  access: AccessMethod[];
  apiAvailable: boolean | "inconnu";
  updateFrequency: string;
  licence: string;
  status: SourceStatus;
  /** Date ISO de dernière vérification de disponibilité ; null = jamais vérifiée par AgriTerre */
  lastCheckedAt: string | null;
  /** Rubriques (assistants) autorisées à utiliser cette source */
  sections: string[];
  note?: string;
}

export interface SourceRef {
  sourceId?: string;
  title: string;
  url: string;
  publisher?: string;
  date?: string; // date de publication si connue
  consultedAt?: string;
  note?: string;
}

export type ContentLevel = "decouverte" | "approfondissement" | "scientifique" | "professionnel";

export type EditorialStatus = "publie" | "en_redaction" | "a_verifier";

export interface ArticleSection {
  id: string;
  title: string;
  /** Niveaux auxquels la section est affichée */
  levels: ContentLevel[];
  body: string; // texte (paragraphes séparés par \n\n, listes avec "- ")
}

export type FeatureStatus = "operationnel" | "partiel" | "en_cours" | "a_configurer" | "demonstration" | "indisponible";
