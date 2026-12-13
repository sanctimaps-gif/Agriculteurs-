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
  { id: "nav", name: "Navigation, rubriques et fil d'Ariane", lot: 1, status: "operationnel", detail: "8 groupes de navigation, 42 rubriques interconnectées, menu mobile." },
  { id: "design", name: "Identité visuelle et responsive", lot: 1, status: "operationnel", detail: "Palette AgriTerre, typographies, gabarit commun, mobile/tablette/ordinateur." },
  { id: "pwa", name: "Application installable (PWA)", lot: 1, status: "operationnel", detail: "Manifeste, icônes, service worker « réseau d'abord » actif en production, page hors ligne." },
  { id: "search", name: "Recherche globale", lot: 1, status: "operationnel", detail: "Moteur plein texte BM25 en français sur toute la bibliothèque AgriTerre." },
  { id: "favorites", name: "Favoris, historique, préférences", lot: 1, status: "operationnel", detail: "Stockés localement sur l'appareil (aucune donnée envoyée). Synchronisation de compte : à configurer avec Supabase." },
  { id: "ai-section", name: "IA spécialisée dans chaque rubrique", lot: 1, status: "a_configurer", detail: "Moteur central partagé, 25 personas, assistant contextuel sur chaque page, recherche documentaire, recherche web restreinte aux sources de la rubrique, citations, analyse de documents PDF/TXT. Sans clé API, l'assistant renvoie uniquement les passages documentaires (mode dégradé signalé).", requires: "ANTHROPIC_API_KEY" },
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
  // Lot 7
  { id: "ai-engine-test", name: "Moteur IA testé de bout en bout", lot: 7, status: "operationnel", detail: "Test automatisé contre un serveur simulant l'API : prompt système, outil documentaire, recherche web restreinte aux domaines autorisés, citations, fin de flux." },
  { id: "sources-check", name: "Vérification automatique des sources", lot: 7, status: "operationnel", detail: "Script npm run sources:check (HEAD puis GET, délai 15 s) produisant un rapport JSON. Les statuts du registre ne sont mis à jour qu'après relecture humaine." },
  { id: "vector-search", name: "Recherche vectorielle (pgvector, embeddings)", lot: 7, status: "en_cours", detail: "Tables et index pgvector prêts dans les migrations ; le pipeline d'ingestion et de calcul d'embeddings n'est pas encore implémenté. La recherche actuelle est plein texte (BM25)." },
  // Lot 8
  { id: "outils", name: "Calculateurs professionnels", lot: 8, status: "operationnel", detail: "Conversions, surface GPS, volumes, rendement, densité de semis, besoins d'irrigation (ETc), marge brute et scénarios, bouillie et apports d'engrais. Formules testées ; résultats indicatifs, sans valeur de conseil." },
  { id: "meteo", name: "Météo agricole", lot: 8, status: "operationnel", detail: "Prévisions 7 jours Open-Meteo (pluie, ET0, vent, gel), alertes indicatives gel, vent > 19 km/h (traitements), fortes pluies. Source et heure affichées. Usage commercial : clé Open-Meteo requise.", requires: "Aucune clé pour un usage non commercial" },
  { id: "exploitation", name: "Gestion d'exploitation", lot: 8, status: "operationnel", detail: "Parcelles, interventions, registre CSV, sauvegarde/restauration JSON — données privées stockées uniquement sur l'appareil. Synchronisation chiffrée par compte : à configurer (Supabase)." },
  // Lot 9
  { id: "carte", name: "Cartographie", lot: 9, status: "operationnel", detail: "Carte OpenStreetMap, régions métropolitaines (IGN Admin Express via france-geojson) reliées aux fiches régionales, sièges d'institutions." },
  { id: "communaute", name: "Communauté modérée", lot: 9, status: "a_configurer", detail: "Publication réservée aux membres, statut de modération, signalement, charte. Aucune géolocalisation précise.", requires: "Supabase (tables posts, reports, RLS)" },
  // Lot 10
  { id: "savoirs", name: "Sols, eau, environnement, sciences, alimentation, réglementation", lot: 10, status: "operationnel", detail: "Six dossiers sourcés distinguant faits, règles juridiques (UE / France), débats et propositions." },
  { id: "actualites", name: "Actualités (flux RSS/Atom)", lot: 10, status: "a_configurer", detail: "Agrégateur de titres avec source, date et lien vers l'original ; aucun flux n'est déclaré par défaut.", requires: "NEWS_FEEDS" },
  { id: "assistants-page", name: "Annuaire des assistants IA", lot: 10, status: "operationnel", detail: "25 assistants : périmètre, limites, outils, sources prioritaires, rubriques." },
  { id: "bibliotheque", name: "Bibliothèque et registre des sources", lot: 10, status: "operationnel", detail: "Registre filtrable (catégorie, niveau, statut, API), études citées avec DOI, collections." },
  { id: "admin", name: "Tableau de bord qualité", lot: 10, status: "operationnel", detail: "Lecture seule : statut des sources, rubriques peu sourcées, fonctionnalités. Édition et modération : rôle administrateur Supabase requis." },
  { id: "e2e", name: "Tests de bout en bout et accessibilité", lot: 10, status: "operationnel", detail: "Playwright : parcours des rubriques, recherche, outils, assistant ; contrôles d'accessibilité de base." },
  // Lot 11 et extension en 12 modules
  { id: "bases-documentaires", name: "Bases documentaires des assistants (sources fournies par les responsables)", lot: 11, status: "operationnel", detail: "Chaque assistant peut recevoir des documents choisis par les responsables d'AgriTerre (PDF avec texte, Word, texte, Markdown, CSV, HTML), indexés à la compilation. Deux modes : « documents uniquement » (aucun web, aucune autre base) ou « documents en priorité ». Non modifiable depuis le site. Mode hors ligne dans le navigateur (extraits exacts). Aucun document fourni à ce jour." },
  { id: "m1-en-direct", name: "Module 1 — AgriTerre en direct", lot: 12, status: "partiel", detail: "Opérationnel : tableau de bord France / UE / Monde (Banque mondiale, valeurs datées), alertes météo calculées sur les prévisions Open-Meteo selon des seuils personnels. À configurer : actualités (NEWS_FEEDS), cotations de marchés (aucune source connectée, aucun prix affiché), alertes par compte (Supabase et tâche planifiée).", requires: "NEWS_FEEDS ; source de prix officielle ; Supabase" },
  { id: "m2-lab", name: "Module 2 — AgriTerre Lab", lot: 12, status: "operationnel", detail: "5 expériences (texture et réserve utile, degrés-jours, bilan hydrique FAO-56, proies-prédateurs, digestion) avec fiche de modèle (variables, hypothèses, équations, sources, limites, domaine de validité, précision), quiz, compte rendu téléchargeable. Modèles testés." },
  { id: "m2-lab-meteo", name: "Lab — données météo passées automatiques", lot: 12, status: "partiel", detail: "La saisie ou le collage de données est opérationnel. La récupération automatique (Open-Meteo, archive de réanalyse) est codée et testée sur des réponses simulées ; elle dépend du quota gratuit d'Open-Meteo par adresse IP." },
  { id: "m3-simulateur", name: "Module 3 — Simulateur d'exploitation", lot: 12, status: "operationnel", detail: "Exploitations virtuelles sur l'appareil, structures de départ sans aucune valeur chiffrée, produit brut, marge brute, amortissements linéaires, résultat simulé avec formules affichées, scénarios comparés, données manquantes signalées, export et import JSON validés." },
  { id: "m4-vision", name: "Module 4 — AgriVision", lot: 12, status: "a_configurer", detail: "Analyse prudente d'une photo (observations séparées des hypothèses, statut et confiance, aucun produit recommandé, garde-fou sur les doses), image réduite sans données EXIF et non conservée, historique local. Testé avec un modèle simulé ; indisponible sans serveur (démonstration statique).", requires: "ANTHROPIC_API_KEY" },
  { id: "m5-observatoire", name: "Module 5 — Observatoire statistique", lot: 12, status: "partiel", detail: "Opérationnel : 25 fiches indicateurs Banque mondiale (définition officielle, producteur, unité, série France / UE / Monde, tableau, export CSV avec métadonnées et licence). Non connectés : Agreste, Eurostat, FAOSTAT ; cartes thématiques par indicateur." },
  { id: "m6-videotheque", name: "Module 6 — Vidéothèque", lot: 12, status: "partiel", detail: "Catalogue fourni par les responsables (fichier validé par les tests), lecteurs officiels chargés au clic (YouTube sans cookie, Vimeo, Dailymotion), favoris, historique, listes de lecture, rattachement aux parcours. Catalogue vide à ce jour." },
  { id: "m7-debats", name: "Module 7 — Débats", lot: 12, status: "partiel", detail: "Structure en 18 parties, 2 dossiers construits à partir d'articles sourcés (parties non rédigées signalées « à documenter »), positions uniquement avec document original (aucune à ce jour), comparaison des positions, quiz, carnet personnel. Commentaires modérés : Supabase requis.", requires: "Positions documentées ; Supabase pour les commentaires" },
  { id: "m8-calendrier", name: "Module 8 — Calendrier agricole", lot: 12, status: "operationnel", detail: "Périodes indicatives de 20 cultures transcrites des fiches (contrôlées par test), filtres, mes cultures, événements personnels et rappels, interventions du carnet d'exploitation, export iCalendar. Échéances officielles : affichées seulement si sourcées (aucune fournie à ce jour)." },
  { id: "m9-territoires", name: "Module 9 — Territoires", lot: 12, status: "partiel", detail: "Carte OSM des lieux sourcés (institutions + fichier fourni par les responsables), filtres, recherche, fiche latérale, encart régional. Position d'une exploitation privée limitée à la commune sans accord. Contributions et modération : Supabase requis.", requires: "Supabase pour les contributions" },
  { id: "m10-parcours", name: "Module 10 — Parcours d'apprentissage", lot: 12, status: "operationnel", detail: "10 parcours sur les pages existantes (liens vérifiés par test), progression (visites, quiz, coches), profil facultatif et recommandations, carnet personnel. Certificats : uniquement délivrés par le serveur après vérification (Supabase requis, non actif)." },
  { id: "m11-comparateur", name: "Module 11 — Comparateur universel", lot: 12, status: "partiel", detail: "Pays et zones (Banque mondiale, export CSV), comparaisons fréquentes, exploitations virtuelles et scénarios, dossiers scientifiques (OGM, bio). Non connectés : exploitations, bio, prix et coûts par pays (Eurostat, Agreste, FAOSTAT)." },
  { id: "m12-assistant", name: "Module 12 — AgriTerre Assistant", lot: 12, status: "a_configurer", detail: "Orchestrateur à moteur partagé : domaines identifiés (testé), recherche dans les rubriques concernées, consignes de distinction des sources, 7 modes de réponse, historique consultable, renommable, exportable, supprimable. Sans clé : recherche documentaire seule, domaines affichés.", requires: "ANTHROPIC_API_KEY" },
  { id: "passerelles", name: "Passerelles entre modules", lot: 12, status: "operationnel", detail: "Observatoire → Comparateur, Lab → Parcours, Simulateur → Comparateur, Vision → Encyclopédie, Vidéothèque → Parcours, Débats → documents officiels, Carnet d'exploitation → Calendrier, Territoires → fiches régionales et Observatoire, Assistant → toutes les rubriques." },
];
