import type { FeatureStatus } from "@/lib/types";

/**
 * Liste honnête de l'état des fonctionnalités (partie 34).
 * Mise à jour à chaque lot. Affichée sur /statut et dans l'administration.
 */
export interface Feature {
  id: string;
  name: string;
  lot: number;
  status: FeatureStatus;
  detail: string;
  requires?: string;
}

export const FEATURES: Feature[] = [
  // Lot 1
  { id: "nav", name: "Navigation, rubriques et fil d'Ariane", lot: 1, status: "operationnel", detail: "8 groupes de navigation, 29 rubriques interconnectées, menu mobile." },
  { id: "design", name: "Identité visuelle et responsive", lot: 1, status: "operationnel", detail: "Palette AgriTerre, typographies, gabarit commun, mobile/tablette/ordinateur." },
  { id: "pwa", name: "Application installable (PWA)", lot: 1, status: "operationnel", detail: "Manifeste, icônes, service worker « réseau d'abord » actif en production, page hors ligne." },
  { id: "search", name: "Recherche globale", lot: 1, status: "operationnel", detail: "Moteur plein texte BM25 en français sur toute la bibliothèque AgriTerre." },
  { id: "favorites", name: "Favoris, historique, préférences", lot: 1, status: "operationnel", detail: "Stockés localement sur l'appareil (aucune donnée envoyée). Synchronisation de compte : à configurer avec Supabase." },
  { id: "ai-section", name: "IA spécialisée dans chaque rubrique", lot: 1, status: "a_configurer", detail: "Moteur central, 14 personas, assistant contextuel sur chaque page, recherche documentaire, recherche web restreinte aux sources de la rubrique, citations, analyse de documents PDF/TXT. Sans clé API, l'assistant renvoie uniquement les passages documentaires (mode dégradé signalé).", requires: "ANTHROPIC_API_KEY" },
  { id: "auth", name: "Comptes et rôles", lot: 1, status: "a_configurer", detail: "Supabase Auth (e-mail + mot de passe ou lien magique), rôles membre/professionnel/enseignant/modérateur/administrateur, RLS.", requires: "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, migrations appliquées" },
  { id: "db", name: "Base de données PostgreSQL (Supabase, PostGIS, pgvector)", lot: 1, status: "a_configurer", detail: "Migrations SQL complètes avec RLS, testées sur PostgreSQL 16 local.", requires: "Projet Supabase" },
  // Lot 2
  { id: "encyclo-cultures", name: "Encyclopédie — cultures", lot: 2, status: "operationnel", detail: "18 fiches détaillées (jusqu'à 23 rubriques, 4 niveaux de lecture) et 10 fiches de synthèse signalées « en rédaction ». Aucun rendement chiffré non sourcé." },
  { id: "encyclo-elevage", name: "Encyclopédie — élevage", lot: 2, status: "operationnel", detail: "9 fiches espèces : races, alimentation, santé, bien-être animal, filière, environnement, réglementation." },
  { id: "encyclo-materiel", name: "Encyclopédie — matériel", lot: 2, status: "operationnel", detail: "14 fiches : fonctionnement, réglages, sécurité, entretien, enjeux, réglementation. Aucun prix affiché." },
  { id: "encyclo-index", name: "Fiches indexées pour les assistants IA", lot: 2, status: "operationnel", detail: "Toutes les fiches alimentent la recherche globale et l'outil documentaire des assistants (rubriques Encyclopédie, Cultures, Élevage, Matériel)." },
  { id: "encyclo-db", name: "Édition des fiches depuis la base de données", lot: 2, status: "en_cours", detail: "Les tables (crops, livestock_*, equipment_catalog) existent ; les fiches sont aujourd'hui versionnées dans le code. L'édition via l'administration arrive au lot 10." },
  // Lot 3
  { id: "france", name: "Agriculture française", lot: 3, status: "operationnel", detail: "Panorama, modèles, enjeux, 18 régions (métropole et outre-mer), frise historique sourcée." },
  { id: "europe", name: "Agriculture européenne et PAC", lot: 3, status: "operationnel", detail: "PAC 2023-2027, propositions post-2027 signalées comme non adoptées, Pacte vert, commerce." },
  { id: "monde", name: "Agriculture mondiale et profils pays", lot: 3, status: "operationnel", detail: "22 profils de pays avec 10 indicateurs Banque mondiale en direct (année affichée), 12 organisations internationales." },
  { id: "institutions", name: "Institutions", lot: 3, status: "operationnel", detail: "17 institutions françaises et européennes : statut, tutelle, missions, site officiel." },
  { id: "organisations", name: "Syndicats, organisations, ONG", lot: 3, status: "operationnel", detail: "20 organisations présentées de façon factuelle ; aucune position attribuée sans source." },
  { id: "revendications", name: "Base des revendications sourcées", lot: 3, status: "en_cours", detail: "Structure et règles en place (tables organization_statements, agricultural_demands) ; base vide tant qu'aucune déclaration vérifiée n'a été saisie." },
  // Lot 4
  { id: "chiffres", name: "Tableau de bord des chiffres", lot: 4, status: "operationnel", detail: "15 indicateurs France / UE / Monde en direct depuis la Banque mondiale, valeurs datées." },
  { id: "comparateur", name: "Comparateur de pays interactif", lot: 4, status: "operationnel", detail: "25 indicateurs, jusqu'à 8 pays ou zones, graphique, tableau, export CSV avec source." },
  { id: "ogm", name: "Comparatif OGM / NGT", lot: 4, status: "operationnel", detail: "Cadre juridique UE et France, proposition NGT signalée, synthèses scientifiques (NASEM 2016, Klümper & Qaim 2014), débats." },
  { id: "bio-conv", name: "Comparatif bio / conventionnel", lot: 4, status: "operationnel", detail: "Méta-analyses publiées (Seufert 2012, Ponisio 2015, Tuck 2014, Clark & Tilman 2017, Reganold & Wachter 2016) et limites." },
  // Lot 5
  { id: "bio", name: "AgriBio et AgriBio IA", lot: 5, status: "operationnel", detail: "Règlement (UE) 2018/848, logos, conversion, certification (renvoi vers la liste INAO), aides, marché ; outil de suivi de conversion en 10 étapes (local)." },
  // Lot 6
  { id: "orientation", name: "AgriOrientation", lot: 6, status: "operationnel", detail: "22 métiers, 8 diplômes, liens officiels uniquement (ONISEP, Chlorofil, Parcoursup racine)." },
  { id: "projet-avenir", name: "Mon projet d'avenir", lot: 6, status: "operationnel", detail: "Questionnaire facultatif, métiers retenus, étapes, notes, export JSON — stocké uniquement sur l'appareil." },
];
