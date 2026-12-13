import type { SourceCategory } from "@/lib/types";

/**
 * Registre des rubriques d'AgriTerre.
 * Chaque rubrique possède : un chemin, un groupe de navigation, un assistant IA
 * contextuel (persona + périmètre propre) et des catégories de sources autorisées.
 * Ajouter une rubrique = ajouter une entrée ici (architecture extensible).
 */

export type PersonaId =
  | "agriexpert"
  | "agrielevage"
  | "agrisol"
  | "agrimeteo"
  | "agrijuridique"
  | "agrienvironnement"
  | "agrieducation"
  | "agrialimentation"
  | "agrieconomie"
  | "agrimetiers"
  | "agribio"
  | "agrimonde"
  | "agriinstitutions"
  | "agridata"
  | "agridirect"
  | "agrilab"
  | "agrisimulateur"
  | "agrivision"
  | "agrivideo"
  | "agridebat"
  | "agricalendrier"
  | "agriterritoires"
  | "agriparcours"
  | "agricomparateur"
  | "agriterre";

export type NavGroup =
  | "decouvrir"
  | "territoires"
  | "acteurs"
  | "donnees"
  | "savoirs"
  | "avenir"
  | "outils"
  | "communaute";

export interface Section {
  id: string;
  title: string;
  shortTitle?: string;
  path: string;
  group: NavGroup;
  description: string;
  persona: PersonaId;
  /** Focus particulier de l'IA de cette rubrique (ajouté aux instructions du persona) */
  aiFocus: string;
  sourceCategories: SourceCategory[];
  /** Sources supplémentaires explicitement autorisées (ids du registre) */
  extraSourceIds?: string[];
  suggestions: string[];
  /** Rubriques dont l'IA peut consulter les contenus (connexion inter-rubriques) */
  related?: string[];
}

export const NAV_GROUPS: { id: NavGroup; title: string; description: string }[] = [
  { id: "decouvrir", title: "Découvrir", description: "Comprendre l'agriculture, encyclopédie, AgriBio" },
  { id: "territoires", title: "Territoires", description: "France, Europe, monde, cartographie" },
  { id: "acteurs", title: "Acteurs", description: "Institutions, syndicats, ONG, revendications" },
  { id: "donnees", title: "Données", description: "Chiffres, comparateurs, actualités, réglementation" },
  { id: "savoirs", title: "Savoirs", description: "Sols, eau, environnement, sciences, alimentation" },
  { id: "avenir", title: "Avenir", description: "Métiers, formations, AgriOrientation" },
  { id: "outils", title: "Outils", description: "Outils pros, météo, exploitation, assistants IA" },
  { id: "communaute", title: "Communauté", description: "Échanges, bibliothèque documentaire" },
];

const fr: SourceCategory[] = ["institution_fr"];

export const SECTIONS: Section[] = [
  {
    id: "accueil", title: "Accueil", path: "/", group: "decouvrir",
    description: "Le portail AgriTerre.",
    persona: "agriexpert",
    aiFocus: "Orienter l'utilisateur dans AgriTerre et répondre aux questions générales sur l'agriculture.",
    sourceCategories: ["institution_fr", "recherche", "europe", "international"],
    suggestions: ["Par où commencer pour comprendre l'agriculture française ?", "Quelles sont les grandes filières agricoles en France ?", "Qu'est-ce que la PAC, en quelques mots ?"],
  },
  {
    id: "decouvrir", title: "Découvrir l'agriculture", shortTitle: "Découvrir", path: "/decouvrir", group: "decouvrir",
    description: "Les bases pour comprendre le monde agricole, à tous les niveaux.",
    persona: "agrieducation",
    aiFocus: "Expliquer simplement les notions agricoles de base, avec des exemples concrets, adaptés au niveau de la personne.",
    sourceCategories: ["institution_fr", "recherche", "orientation"],
    suggestions: ["Comment pousse un grain de blé ?", "Quelle différence entre culture et élevage ?", "Pourquoi fait-on des rotations de cultures ?"],
    related: ["encyclopedie", "sols"],
  },
  {
    id: "encyclopedie", title: "Encyclopédie agricole", shortTitle: "Encyclopédie", path: "/encyclopedie", group: "decouvrir",
    description: "Cultures, élevages, matériel : fiches structurées et sourcées.",
    persona: "agriexpert",
    aiFocus: "Répondre sur les cultures, les élevages et le matériel agricole en s'appuyant sur les fiches de l'encyclopédie et les instituts techniques.",
    sourceCategories: ["recherche", "institution_fr"],
    suggestions: ["Quelles sont les principales maladies du blé tendre ?", "Comment fonctionne la rotation colza-blé-orge ?", "Quels besoins en eau pour le maïs ?"],
    related: ["sols", "chiffres", "sciences"],
  },
  {
    id: "cultures", title: "Cultures végétales", path: "/encyclopedie/cultures", group: "decouvrir",
    description: "Grandes cultures, vigne, arboriculture, maraîchage.",
    persona: "agriexpert",
    aiFocus: "Spécialiste des productions végétales : agronomie, cycles, protection des cultures, variétés.",
    sourceCategories: ["recherche", "institution_fr"],
    suggestions: ["Quel est le cycle du tournesol ?", "Comment prévenir le mildiou de la vigne ?", "Pourquoi les légumineuses enrichissent-elles le sol en azote ?"],
    related: ["sols", "eau", "bio"],
  },
  {
    id: "elevage", title: "Élevage", path: "/encyclopedie/elevage", group: "decouvrir",
    description: "Bovins, ovins, caprins, porcs, volailles, apiculture, aquaculture…",
    persona: "agrielevage",
    aiFocus: "Spécialiste des productions animales : races, alimentation, santé, bien-être, réglementation.",
    sourceCategories: ["recherche", "institution_fr"],
    suggestions: ["Qu'est-ce qu'une race mixte en bovins ?", "Quelles obligations de bien-être pour les poules pondeuses ?", "Comment fonctionne la traçabilité bovine ?"],
    related: ["alimentation", "reglementation"],
  },
  {
    id: "materiel", title: "Matériel agricole", path: "/encyclopedie/materiel", group: "decouvrir",
    description: "Tracteurs, semoirs, pulvérisateurs, robots, capteurs…",
    persona: "agriexpert",
    aiFocus: "Expliquer les fonctions, usages, limites, sécurité et entretien général du matériel agricole, sans recommander de marque.",
    sourceCategories: ["recherche", "institution_fr", "organisation_pro"],
    suggestions: ["À quoi sert un déchaumeur ?", "Quelles règles de sécurité autour d'une prise de force ?", "Que peut faire un robot de désherbage ?"],
  },
  {
    id: "bio", title: "AgriBio — Agriculture biologique", shortTitle: "AgriBio", path: "/bio", group: "decouvrir",
    description: "Réglementation, certification, conversion, techniques, marchés du bio.",
    persona: "agribio",
    aiFocus: "Agriculture biologique : réglementation UE (règlement 2018/848) et France, certification, conversion, techniques, économie.",
    sourceCategories: ["bio", "institution_fr", "europe"],
    suggestions: ["Combien de temps dure la conversion en bio ?", "Quelle différence entre le logo AB et l'Eurofeuille ?", "Comment gérer les adventices sans herbicide de synthèse ?"],
    related: ["chiffres", "sciences", "france", "comparateurs"],
  },
  {
    id: "france", title: "Agriculture française", shortTitle: "France", path: "/france", group: "territoires",
    description: "Territoires, histoire, modèles agricoles de la France.",
    persona: "agriexpert",
    aiFocus: "Agriculture française : territoires, filières, histoire, modèles agricoles, données Agreste/FranceAgriMer.",
    sourceCategories: fr,
    extraSourceIds: ["inrae", "insee", "datagouv"],
    suggestions: ["Quelles régions produisent le plus de céréales ?", "Comment a évolué le nombre d'exploitations ?", "Qu'est-ce que la polyculture-élevage ?"],
    related: ["chiffres", "institutions"],
  },
  {
    id: "europe", title: "Agriculture européenne", shortTitle: "Europe", path: "/europe", group: "territoires",
    description: "PAC, marchés, réglementations et comparaisons entre États membres.",
    persona: "agrimonde",
    aiFocus: "Agriculture de l'Union européenne : PAC, réglementation, marchés, Eurostat, EFSA.",
    sourceCategories: ["europe"],
    suggestions: ["Comment est structurée la PAC 2023-2027 ?", "Qu'est-ce qu'un plan stratégique national ?", "Quel rôle joue l'EFSA ?"],
    related: ["reglementation", "comparateurs"],
  },
  {
    id: "monde", title: "Agriculture mondiale", shortTitle: "Monde", path: "/monde", group: "territoires",
    description: "Continents, pays, organisations internationales, commerce mondial.",
    persona: "agrimonde",
    aiFocus: "Agriculture mondiale : pays, continents, FAO, Banque mondiale, OMC, OCDE, sécurité alimentaire, commerce.",
    sourceCategories: ["international", "recherche_environnement"],
    suggestions: ["Quels pays ont les meilleurs rendements céréaliers ?", "Quel est le rôle de la FAO ?", "Qu'est-ce que la souveraineté alimentaire ?"],
    related: ["chiffres", "comparateurs"],
  },
  {
    id: "carte", title: "Cartographie agricole", shortTitle: "Carte", path: "/carte", group: "territoires",
    description: "Carte interactive : régions, organismes, pays.",
    persona: "agridata",
    aiFocus: "Aider à lire la carte et les données géographiques agricoles ; expliquer les couches affichées et leurs sources.",
    sourceCategories: ["meteo_eau_sols", "institution_fr"],
    suggestions: ["Que montre la couche « régions » ?", "Où se trouvent les principaux organismes de recherche agricole ?"],
  },
  {
    id: "institutions", title: "Institutions et politiques", shortTitle: "Institutions", path: "/institutions", group: "acteurs",
    description: "Qui décide et qui agit ? Ministères, établissements publics, politiques agricoles.",
    persona: "agriinstitutions",
    aiFocus: "Institutions agricoles françaises et politiques publiques : missions, statuts, dispositifs. Distinguer administration, établissement public, organisme professionnel.",
    sourceCategories: ["institution_fr", "europe"],
    suggestions: ["Quelle différence entre FranceAgriMer et l'ASP ?", "À quoi servent les chambres d'agriculture ?", "Qu'est-ce que l'INAO ?"],
    related: ["reglementation"],
  },
  {
    id: "organisations", title: "Syndicats et organisations", shortTitle: "Syndicats", path: "/organisations", group: "acteurs",
    description: "Qui représente les agriculteurs ? Syndicats, organisations professionnelles, ONG.",
    persona: "agriinstitutions",
    aiFocus: "Syndicats agricoles, organisations professionnelles, ONG : présenter leurs positions documentées SANS en favoriser aucune. Toujours citer la source primaire (site officiel, communiqué daté). Ne jamais confondre déclaration individuelle et position officielle.",
    sourceCategories: ["syndicat", "organisation_pro", "ong"],
    suggestions: ["Quelles sont les positions publiques des syndicats sur la gestion de l'eau ?", "Quelle différence entre la FNSEA et la Confédération paysanne ?", "Qu'est-ce qu'une CUMA ?"],
    related: ["revendications", "institutions"],
  },
  {
    id: "revendications", title: "Revendications et débats", shortTitle: "Revendications", path: "/revendications", group: "acteurs",
    description: "Suivi documenté des revendications agricoles et des réponses publiques.",
    persona: "agriinstitutions",
    aiFocus: "Revendications agricoles : contexte, organisation porteuse, demandes, réponses gouvernementales, mesures adoptées. Distinguer faits, déclarations, annonces et textes adoptés.",
    sourceCategories: ["syndicat", "institution_fr", "presse"],
    suggestions: ["Quelles étaient les principales revendications des mobilisations agricoles récentes ?", "Quelles mesures de simplification ont été annoncées ?"],
    related: ["organisations", "reglementation"],
  },
  {
    id: "chiffres", title: "L'agriculture en chiffres", shortTitle: "Chiffres", path: "/chiffres", group: "donnees",
    description: "Observatoire statistique : indicateurs datés, sourcés, comparables.",
    persona: "agridata",
    aiFocus: "Statistiques agricoles : toujours donner l'année, l'unité, le territoire, la source et la méthode. Utiliser l'outil Banque mondiale pour les valeurs internationales.",
    sourceCategories: ["institution_fr", "international", "europe"],
    suggestions: ["Quelle part du territoire français est agricole ?", "Comment ont évolué les rendements céréaliers en France ?", "Quelle part de l'emploi représente l'agriculture ?"],
    related: ["comparateurs", "monde"],
  },
  {
    id: "comparateurs", title: "Comparatifs agricoles", shortTitle: "Comparateurs", path: "/comparateurs", group: "donnees",
    description: "Comparer pays, systèmes de production, OGM et sans OGM, bio et conventionnel.",
    persona: "agricomparateur",
    aiFocus: "Comparaisons rigoureuses : conditions, contextes, limites. Ne jamais affirmer qu'un système est toujours meilleur. Distinguer OGM, sélection classique et NGT.",
    sourceCategories: ["international", "recherche", "europe", "ogm"],
    suggestions: ["Que disent les méta-analyses sur les rendements bio vs conventionnel ?", "Quelle différence entre OGM et nouvelles techniques génomiques ?", "Comparer les rendements céréaliers France / Allemagne"],
    related: ["chiffres", "sciences", "bio"],
  },
  {
    id: "actualites", title: "Actualités agricoles", shortTitle: "Actualités", path: "/actualites", group: "donnees",
    description: "Actualités françaises, européennes et mondiales, classées et sourcées.",
    persona: "agriexpert",
    aiFocus: "Actualités agricoles : distinguer faits, déclarations, revendications, annonces et analyses ; toujours dater et sourcer ; privilégier les sources primaires.",
    sourceCategories: ["presse", "institution_fr", "europe"],
    suggestions: ["Quelles sont les dernières annonces du ministère de l'Agriculture ?", "Que se passe-t-il au niveau européen sur la PAC ?"],
  },
  {
    id: "reglementation", title: "Réglementation et aides", shortTitle: "Réglementation", path: "/reglementation", group: "donnees",
    description: "PAC, aides, foncier, environnement, bien-être animal : textes et statuts juridiques.",
    persona: "agrijuridique",
    aiFocus: "Réglementation agricole : toujours préciser le statut (proposition, adopté, promulgué, publié, en vigueur, modifié, abrogé), la date, le territoire et la référence officielle (Légifrance, EUR-Lex). Ne remplace pas un juriste.",
    sourceCategories: ["institution_fr", "europe"],
    extraSourceIds: ["legifrance", "eurlex"],
    suggestions: ["Quelles conditions pour la DJA (aide à l'installation) ?", "Qu'est-ce que la conditionnalité de la PAC ?", "Où trouver le texte du règlement bio européen ?"],
    related: ["institutions", "bio"],
  },
  {
    id: "sols", title: "Sols et agronomie", shortTitle: "Sols", path: "/sols", group: "savoirs",
    description: "Fertilité, matière organique, érosion, vie du sol, couverts.",
    persona: "agrisol",
    aiFocus: "Sols et agronomie : fertilité, structure, matière organique, biologie du sol, érosion, couverts végétaux.",
    sourceCategories: ["meteo_eau_sols", "recherche"],
    suggestions: ["Comment augmenter la matière organique d'un sol ?", "Qu'est-ce que le tassement et comment l'éviter ?", "À quoi servent les couverts végétaux ?"],
    related: ["environnement", "cultures"],
  },
  {
    id: "eau", title: "Eau et ressources", shortTitle: "Eau", path: "/eau", group: "savoirs",
    description: "Irrigation, nappes, sécheresse, qualité et économie de l'eau.",
    persona: "agrienvironnement",
    aiFocus: "Eau en agriculture : irrigation, ressources, nappes, sécheresse, stockage, qualité, réutilisation. Citer Eaufrance, BNPE, BRGM.",
    sourceCategories: ["meteo_eau_sols", "institution_fr"],
    suggestions: ["Quelle part de l'eau prélevée sert à l'irrigation ?", "Qu'est-ce que la REUT (réutilisation des eaux usées traitées) ?", "Comment fonctionne une irrigation goutte-à-goutte ?"],
    related: ["environnement", "meteo"],
  },
  {
    id: "environnement", title: "Agroécologie et environnement", shortTitle: "Environnement", path: "/environnement", group: "savoirs",
    description: "Biodiversité, climat, énergie, agroécologie.",
    persona: "agrienvironnement",
    aiFocus: "Agroécologie, biodiversité, climat, énergie : présenter les effets documentés ET les limites/arbitrages.",
    sourceCategories: ["recherche_environnement", "institution_fr", "recherche"],
    extraSourceIds: ["ademe", "ofb", "ipcc"],
    suggestions: ["Quelles sont les principales sources d'émissions agricoles ?", "Qu'est-ce que l'agrivoltaïsme ?", "Pourquoi les haies sont-elles utiles ?"],
    related: ["sols", "eau", "chiffres"],
  },
  {
    id: "sciences", title: "Sciences et recherche", shortTitle: "Sciences", path: "/sciences", group: "savoirs",
    description: "Agronomie, génétique, microbiologie, robotique, biotechnologies…",
    persona: "agriexpert",
    aiFocus: "Recherche agricole : distinguer résultats expérimentaux, hypothèses et connaissances établies ; citer auteurs, date, organisme et limites.",
    sourceCategories: ["recherche", "recherche_environnement"],
    suggestions: ["Qu'est-ce que la sélection génomique ?", "Que sait-on du microbiote des sols ?", "Où en est la robotique agricole ?"],
    related: ["comparateurs", "environnement"],
  },
  {
    id: "alimentation", title: "Alimentation et filières", shortTitle: "Alimentation", path: "/alimentation", group: "savoirs",
    description: "Du champ à l'assiette : filières, acteurs, normes, labels.",
    persona: "agrialimentation",
    aiFocus: "Filières et systèmes alimentaires : production, transformation, distribution, consommation, qualité, labels (AOP, IGP, Label Rouge, AB).",
    sourceCategories: ["institution_fr", "international", "europe"],
    extraSourceIds: ["anses", "efsa", "franceagrimer"],
    suggestions: ["Quelle différence entre AOP et IGP ?", "Comment est organisée la filière lait ?", "Qu'est-ce que la loi EGalim ?"],
    related: ["chiffres", "reglementation"],
  },
  {
    id: "orientation", title: "AgriOrientation — Métiers et formations", shortTitle: "AgriOrientation", path: "/orientation", group: "avenir",
    description: "Trouve ton avenir dans l'agriculture : métiers, études, Parcoursup.",
    persona: "agrimetiers",
    aiFocus: "Orientation : métiers et formations agricoles. Ne jamais garantir un emploi ou une admission, ne jamais inventer de formation, d'établissement ou de lien Parcoursup. Ne jamais demander d'identifiants. Proposer plusieurs pistes sans décider à la place de l'élève.",
    sourceCategories: ["orientation"],
    suggestions: ["Quels métiers pour travailler sur la gestion de l'eau ?", "Quelles études pour devenir ingénieur agronome ?", "Quelle différence entre un BTSA et un BUT ?"],
    related: ["sciences", "environnement"],
  },
  {
    id: "outils", title: "Outils professionnels", shortTitle: "Outils", path: "/outils", group: "outils",
    description: "Calculateurs agronomiques et économiques avec hypothèses explicites.",
    persona: "agrieconomie",
    aiFocus: "Aider à utiliser les calculateurs AgriTerre et à interpréter les résultats : rappeler les hypothèses, unités et limites. Un calcul est une estimation, pas une mesure.",
    sourceCategories: ["recherche", "institution_fr"],
    suggestions: ["Comment calculer une densité de semis en kg/ha ?", "Comment estimer les besoins en eau d'une culture ?", "Comment calculer une marge brute ?"],
  },
  {
    id: "exploitation", title: "Gestion d'exploitation", shortTitle: "Mon exploitation", path: "/exploitation", group: "outils",
    description: "Parcelles, cultures, interventions, récoltes, stocks, journal.",
    persona: "agrieconomie",
    aiFocus: "Gestion d'exploitation : organisation des données de parcelles, rotations, interventions, traçabilité. Ne jamais accéder aux données privées de l'utilisateur sans qu'il les partage lui-même.",
    sourceCategories: ["institution_fr", "recherche"],
    suggestions: ["Comment organiser mon registre des interventions ?", "Comment planifier une rotation sur 5 ans ?"],
  },
  {
    id: "meteo", title: "Météo agricole", shortTitle: "Météo", path: "/meteo", group: "outils",
    description: "Prévisions, cumuls, évapotranspiration, risques de gel et de chaleur.",
    persona: "agrimeteo",
    aiFocus: "Météo agricole : interpréter les prévisions fournies par l'outil météo (jamais en inventer), expliquer gel, ETP, cumuls, fiabilité des prévisions.",
    sourceCategories: ["meteo_eau_sols"],
    suggestions: ["Qu'est-ce que l'évapotranspiration de référence (ET0) ?", "À partir de quelle température y a-t-il un risque de gel pour la vigne ?", "Quelle est la fiabilité d'une prévision à 7 jours ?"],
  },
  {
    id: "assistants", title: "Assistants IA", shortTitle: "Assistants IA", path: "/assistants", group: "outils",
    description: "Les 25 assistants spécialisés d'AgriTerre et AgriTerre Assistant.",
    persona: "agriexpert",
    aiFocus: "Présenter les assistants AgriTerre et orienter vers le plus adapté.",
    sourceCategories: ["institution_fr", "recherche"],
    suggestions: ["Quel assistant utiliser pour une question sur la PAC ?", "Comment les assistants citent-ils leurs sources ?"],
  },
  {
    id: "communaute", title: "Communauté", path: "/communaute", group: "communaute",
    description: "Questions, discussions et partage de ressources entre passionnés et professionnels.",
    persona: "agriexpert",
    aiFocus: "Aider à formuler une question claire pour la communauté et rappeler les règles de bienveillance et de confidentialité.",
    sourceCategories: ["institution_fr"],
    suggestions: ["Comment bien poser une question technique ?", "Quelles sont les règles de la communauté ?"],
  },
  {
    id: "bibliotheque", title: "Bibliothèque documentaire", shortTitle: "Bibliothèque", path: "/bibliotheque", group: "communaute",
    description: "Registre des sources, documents indexés, citations.",
    persona: "agridata",
    aiFocus: "Aider à trouver la bonne source ou le bon document dans la bibliothèque, expliquer la hiérarchie des sources et comment citer.",
    sourceCategories: ["institution_fr", "recherche", "europe", "international"],
    suggestions: ["Quelle source pour les statistiques agricoles françaises ?", "Comment citer un rapport INRAE ?"],
  },
  {
    id: "en-direct", title: "AgriTerre en direct — Observatoire et actualités", shortTitle: "En direct", path: "/en-direct", group: "donnees",
    description: "Situation agricole en France, en Europe et dans le monde : dernières données publiées, marchés, actualités, alertes.",
    persona: "agridirect",
    aiFocus: "Faire le point sur la situation agricole avec des informations datées : dernières statistiques disponibles, publications de marché, actualités. Toujours indiquer la date et la période couverte.",
    sourceCategories: ["institution_fr", "europe", "international", "presse"],
    suggestions: ["Quelles sont les dernières statistiques disponibles sur la surface agricole française ?", "Comment évolue la production céréalière mondiale ?", "Où trouver les publications officielles sur les prix agricoles ?"],
    related: ["chiffres", "actualites", "observatoire", "comparateurs"],
  },
  {
    id: "observatoire", title: "Observatoire des données agricoles", shortTitle: "Observatoire", path: "/observatoire", group: "donnees",
    description: "Indicateurs détaillés (définition, unité, source, méthode, licence), tableaux de bord thématiques, carte et exports.",
    persona: "agridata",
    aiFocus: "Expliquer un indicateur, interpréter un graphique, comparer des territoires, détecter les données manquantes et les limites méthodologiques.",
    sourceCategories: ["institution_fr", "europe", "international", "recherche_environnement"],
    suggestions: ["Que mesure l'indicateur « terres arables » de la Banque mondiale ?", "Pourquoi deux sources donnent-elles des surfaces agricoles différentes ?", "Comment lire une série avec des années manquantes ?"],
    related: ["chiffres", "comparateurs", "en-direct", "monde"],
  },
  {
    id: "lab", title: "AgriTerre Lab — Laboratoire virtuel", shortTitle: "Lab", path: "/lab", group: "savoirs",
    description: "Expériences interactives et simulations pédagogiques : sols, plantes, eau, biologie animale, écologie.",
    persona: "agrilab",
    aiFocus: "Expliquer les expériences et les modèles du laboratoire (variables, hypothèses, équations, limites), interpréter les résultats simulés et relier aux fiches AgriTerre.",
    sourceCategories: ["recherche", "meteo_eau_sols", "recherche_environnement"],
    suggestions: ["Pourquoi un sol argileux retient-il plus d'eau qu'un sol sableux ?", "Qu'est-ce qu'un degré-jour de croissance ?", "Que montre le modèle proies-prédateurs ?"],
    related: ["sols", "eau", "sciences", "environnement", "parcours"],
  },
  {
    id: "simulateur", title: "Simulateur d'exploitation agricole", shortTitle: "Simulateur", path: "/simulateur", group: "outils",
    description: "Créez une exploitation virtuelle, saisissez vos hypothèses, simulez et comparez des scénarios technico-économiques.",
    persona: "agrisimulateur",
    aiFocus: "Expliquer les calculs et hypothèses du simulateur, identifier les données manquantes, comparer des scénarios. Ne jamais inventer de rendement, prix ou coût.",
    sourceCategories: ["institution_fr", "recherche", "organisation_pro"],
    suggestions: ["Comment est calculée la marge brute ?", "Qu'est-ce qu'un amortissement linéaire ?", "Quelles informations me manquent pour comparer deux rotations ?"],
    related: ["outils", "exploitation", "comparateurs", "cultures", "elevage"],
  },
  {
    id: "vision", title: "AgriTerre Vision — Reconnaissance par l'image", shortTitle: "Vision", path: "/vision", group: "outils",
    description: "Analyse indicative de photos : plantes, symptômes, machines, sols — hypothèses, niveau de confiance et limites.",
    persona: "agrivision",
    aiFocus: "Analyser des images agricoles en séparant observation, identification probable, hypothèse et information indéterminable ; ne jamais affirmer un diagnostic ni recommander de produit.",
    sourceCategories: ["recherche", "institution_fr"],
    suggestions: ["Quelles informations aident à interpréter une tache sur une feuille ?", "Que peut-on déduire d'une photo de sol ?", "Pourquoi une photo ne suffit-elle pas pour un diagnostic ?"],
    related: ["cultures", "materiel", "sols", "encyclopedie"],
  },
  {
    id: "videotheque", title: "Vidéothèque agricole", shortTitle: "Vidéothèque", path: "/videotheque", group: "decouvrir",
    description: "Reportages, cours, conférences et démonstrations sélectionnés, avec leurs droits de diffusion.",
    persona: "agrivideo",
    aiFocus: "Aider à trouver une vidéo et expliquer les notions abordées, en précisant si le contenu ou seulement les métadonnées ont été consultés.",
    sourceCategories: ["institution_fr", "recherche", "orientation"],
    suggestions: ["Quelles vidéos pour découvrir l'élevage ?", "Comment les vidéos sont-elles sélectionnées ?"],
    related: ["parcours", "decouvrir", "orientation"],
  },
  {
    id: "debats", title: "AgriTerre Débats — Comprendre les grands enjeux", shortTitle: "Débats", path: "/debats", group: "acteurs",
    description: "Dossiers pluralistes : définitions, données, positions documentées, consensus, désaccords et incertitudes.",
    persona: "agridebat",
    aiFocus: "Présenter les positions documentées sans caricature, distinguer niveaux de preuve et types de discours, signaler les fausses équivalences, ne jamais orienter l'opinion.",
    sourceCategories: ["institution_fr", "recherche", "europe", "syndicat", "ong", "organisation_pro"],
    extraSourceIds: ["ipcc", "efsa", "anses"],
    suggestions: ["Quels sont les points de consensus et de désaccord sur l'irrigation ?", "Comment distinguer un résultat scientifique d'une position militante ?", "Que dit la réglementation européenne sur les nouvelles techniques génomiques ?"],
    related: ["revendications", "organisations", "institutions", "comparateurs"],
  },
  {
    id: "calendrier", title: "Calendrier agricole", shortTitle: "Calendrier", path: "/calendrier", group: "outils",
    description: "Périodes indicatives des cultures et des élevages, événements, échéances officielles sourcées et rappels personnels.",
    persona: "agricalendrier",
    aiFocus: "Expliquer les périodes agricoles et les échéances en distinguant toujours calendrier indicatif et échéance officielle sourcée.",
    sourceCategories: ["institution_fr", "recherche", "meteo_eau_sols"],
    suggestions: ["Quand sème-t-on le blé tendre d'hiver ?", "Qu'est-ce que la mise à l'herbe ?", "Où trouver la date officielle de la déclaration PAC ?"],
    related: ["cultures", "elevage", "meteo", "reglementation", "simulateur"],
  },
  {
    id: "territoires", title: "AgriTerritoires — Les lieux du monde agricole", shortTitle: "Territoires", path: "/territoires", group: "territoires",
    description: "Carte des établissements, instituts, organisations et lieux de découverte agricoles, avec fiches sourcées.",
    persona: "agriterritoires",
    aiFocus: "Répondre à partir des fiches de lieux vérifiées ; ne jamais inventer de lieu ni publier la localisation précise d'une exploitation privée.",
    sourceCategories: ["institution_fr", "recherche", "orientation"],
    suggestions: ["Quels instituts de recherche agricole sont référencés ?", "Quelles productions caractérisent la Bretagne ?", "Comment proposer la fiche d'une ferme pédagogique ?"],
    related: ["carte", "france", "institutions", "observatoire"],
  },
  {
    id: "parcours", title: "AgriTerre Parcours — Apprendre et progresser", shortTitle: "Parcours", path: "/parcours", group: "avenir",
    description: "Parcours d'apprentissage, quiz, progression et carnet personnel, reliés aux fiches, expériences et métiers.",
    persona: "agriparcours",
    aiFocus: "Expliquer les leçons au niveau choisi, proposer des ressources, aider à construire un parcours, relier aux métiers et formations officielles.",
    sourceCategories: ["orientation", "recherche", "institution_fr"],
    suggestions: ["Par quel parcours commencer pour découvrir l'agriculture ?", "Quelle différence entre un BTSA et une licence professionnelle ?", "Explique-moi la photosynthèse simplement."],
    related: ["orientation", "lab", "encyclopedie", "decouvrir", "videotheque"],
  },
  {
    id: "assistant", title: "AgriTerre Assistant", shortTitle: "AgriTerre Assistant", path: "/assistant", group: "outils",
    description: "L'assistant de toute la plateforme : il mobilise les connaissances de toutes les rubriques et garde un historique que vous contrôlez.",
    persona: "agriterre",
    aiFocus: "Question transversale : identifier les domaines, chercher dans toutes les rubriques, comparer sans inventer de consensus, orienter vers l'assistant spécialisé.",
    sourceCategories: ["institution_fr", "recherche", "europe", "international", "recherche_environnement", "meteo_eau_sols", "bio"],
    suggestions: ["Comment la sécheresse influence-t-elle la production de blé en France et quelles solutions existent ?", "Compare l'agriculture biologique française avec celle de l'Allemagne.", "Quels métiers pour travailler sur les sols ?"],
    related: ["encyclopedie", "cultures", "elevage", "sols", "eau", "environnement", "sciences", "bio", "chiffres", "comparateurs", "reglementation", "orientation", "france", "europe", "monde"],
  },
  {
    id: "admin", title: "Administration", path: "/admin", group: "communaute",
    description: "Sources, assistants, qualité des données, statut des fonctionnalités.",
    persona: "agridata",
    aiFocus: "Aider l'administrateur à comprendre l'état des sources, des index et des assistants.",
    sourceCategories: ["institution_fr"],
    suggestions: ["Quelles sources n'ont jamais été vérifiées ?"],
  },
];

export function getSection(id: string): Section {
  const s = SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`Rubrique inconnue : ${id}`);
  return s;
}

export function sectionsByGroup(group: NavGroup): Section[] {
  return SECTIONS.filter((s) => s.group === group && s.id !== "accueil");
}
