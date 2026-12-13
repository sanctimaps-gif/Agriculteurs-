import { getSource } from "@/content/sources";
import { ref } from "@/content/encyclopedie/schema";
import type { Article } from "./types";

export interface Institution {
  sourceId: string;
  acronym: string;
  statut: string;
  tutelle?: string;
  missions: string;
  level: "national" | "regional" | "europeen";
}

/** Institutions publiques françaises et européennes : statuts et missions (sources officielles). */
export const INSTITUTIONS: Institution[] = [
  { sourceId: "agriculture-gouv", acronym: "MASA", statut: "Administration centrale de l'État", missions: "Conçoit et met en œuvre la politique agricole, alimentaire, forestière et de la pêche ; négocie au Conseil de l'UE ; sécurité sanitaire des aliments ; enseignement agricole.", level: "national" },
  { sourceId: "draaf", acronym: "DRAAF", statut: "Services déconcentrés de l'État (région)", tutelle: "Ministère de l'Agriculture", missions: "Déclinent la politique agricole en région, enseignement agricole, statistique régionale, alimentation.", level: "regional" },
  { sourceId: "franceagrimer", acronym: "FranceAgriMer", statut: "Établissement public administratif", tutelle: "Ministère de l'Agriculture", missions: "Suivi et analyse des marchés, gestion d'aides nationales et européennes par filière, gestion de crises.", level: "national" },
  { sourceId: "asp", acronym: "ASP", statut: "Établissement public administratif", tutelle: "Ministères de l'Agriculture et de l'Emploi notamment", missions: "Organisme payeur des aides de la PAC en France (et d'autres aides publiques), contrôles.", level: "national" },
  { sourceId: "inao", acronym: "INAO", statut: "Établissement public administratif", tutelle: "Ministère de l'Agriculture", missions: "Reconnaissance et protection des signes officiels de qualité et d'origine (AOP, IGP, Label Rouge, STG, agriculture biologique), agrément des organismes certificateurs.", level: "national" },
  { sourceId: "agreste", acronym: "SSP / Agreste", statut: "Service statistique ministériel", tutelle: "Ministère de l'Agriculture", missions: "Statistique publique agricole : recensements, enquêtes, statistique agricole annuelle, conjoncture.", level: "national" },
  { sourceId: "chambres-agriculture", acronym: "Chambres d'agriculture", statut: "Établissements publics administratifs dirigés par des élus professionnels", missions: "Représentation des intérêts agricoles auprès des pouvoirs publics, conseil et accompagnement des agriculteurs. Membres élus tous les six ans par les agriculteurs (listes syndicales).", level: "national" },
  { sourceId: "msa", acronym: "MSA", statut: "Organisme de sécurité sociale (régime agricole)", missions: "Protection sociale des exploitants et salariés agricoles : santé, famille, retraite, santé-sécurité au travail.", level: "national" },
  { sourceId: "safer", acronym: "SAFER", statut: "Sociétés anonymes sans but lucratif, missions de service public", missions: "Régulation du marché foncier rural (droit de préemption), installation, protection de l'environnement et des paysages.", level: "regional" },
  { sourceId: "inrae", acronym: "INRAE", statut: "Établissement public à caractère scientifique et technologique", tutelle: "Ministères de la Recherche et de l'Agriculture", missions: "Recherche publique sur l'agriculture, l'alimentation et l'environnement.", level: "national" },
  { sourceId: "anses", acronym: "ANSES", statut: "Établissement public administratif", tutelle: "Ministères de la Santé, de l'Agriculture, de l'Environnement, du Travail et de la Consommation", missions: "Évaluation des risques sanitaires (alimentation, environnement, travail, santé animale et végétale) ; délivre les autorisations de mise sur le marché des produits phytopharmaceutiques en France.", level: "national" },
  { sourceId: "ofb", acronym: "OFB", statut: "Établissement public administratif", tutelle: "Ministères de l'Écologie et de l'Agriculture", missions: "Protection de la biodiversité, police de l'environnement (eau, espèces), connaissance.", level: "national" },
  { sourceId: "ademe", acronym: "ADEME", statut: "Établissement public industriel et commercial", missions: "Transition écologique : énergie, déchets, climat, y compris en agriculture (méthanisation, bilans carbone).", level: "national" },
  { sourceId: "cese", acronym: "CESE", statut: "Assemblée constitutionnelle consultative", missions: "Rend des avis sur les politiques publiques, dont agricoles, en représentant la société civile organisée.", level: "national" },
  { sourceId: "ec-agri", acronym: "DG AGRI", statut: "Direction générale de la Commission européenne", missions: "Propose et gère la politique agricole commune.", level: "europeen" },
  { sourceId: "europarl", acronym: "Parlement européen", statut: "Institution de l'Union européenne", missions: "Colégislateur avec le Conseil (procédure législative ordinaire) ; sa commission AGRI traite de l'agriculture.", level: "europeen" },
  { sourceId: "efsa", acronym: "EFSA", statut: "Agence de l'Union européenne", missions: "Évaluation scientifique des risques liés aux aliments, aux substances actives phytopharmaceutiques, aux OGM et à la santé animale.", level: "europeen" },
];

export interface Organisation {
  sourceId: string;
  name: string;
  type: "syndicat" | "professionnelle" | "ong" | "cooperation";
  presentation: string;
}

/**
 * Présentation factuelle et neutre. AgriTerre n'attribue AUCUNE position à une organisation
 * sans déclaration publique sourcée : les positions sont consultables sur leurs sites officiels.
 */
export const ORGANISATIONS: Organisation[] = [
  { sourceId: "fnsea", name: "FNSEA", type: "syndicat", presentation: "Fédération nationale des syndicats d'exploitants agricoles, fondée en 1946. Fédère des syndicats départementaux et des associations spécialisées par production." },
  { sourceId: "ja", name: "Jeunes Agriculteurs", type: "syndicat", presentation: "Syndicat des agriculteurs de moins de 35 ans, issu du Centre national des jeunes agriculteurs (CNJA) créé en 1957. Agit notamment sur l'installation." },
  { sourceId: "cr", name: "Coordination rurale", type: "syndicat", presentation: "Organisation syndicale née au début des années 1990, à la suite de la mobilisation contre la réforme de la PAC de 1992." },
  { sourceId: "confpay", name: "Confédération paysanne", type: "syndicat", presentation: "Syndicat créé en 1987, membre de la Via Campesina, qui défend un modèle d'agriculture paysanne." },
  { sourceId: "modef", name: "MODEF", type: "syndicat", presentation: "Mouvement de défense des exploitants familiaux, créé en 1959." },
  { sourceId: "coop-agricole", name: "La Coopération agricole", type: "professionnelle", presentation: "Organisation représentant les coopératives agricoles, agroalimentaires et agro-industrielles françaises." },
  { sourceId: "fncuma", name: "FNCUMA", type: "cooperation", presentation: "Fédération nationale des coopératives d'utilisation de matériel agricole." },
  { sourceId: "fnab", name: "FNAB", type: "professionnelle", presentation: "Fédération nationale d'agriculture biologique, réseau de producteurs bio." },
  { sourceId: "civam", name: "Réseau CIVAM", type: "professionnelle", presentation: "Centres d'initiatives pour valoriser l'agriculture et le milieu rural : groupes d'agriculteurs et de ruraux." },
  { sourceId: "terre-de-liens", name: "Terre de Liens", type: "ong", presentation: "Mouvement associatif et foncier qui acquiert des terres pour y installer des agriculteurs." },
  { sourceId: "wwf-fr", name: "WWF France", type: "ong", presentation: "Organisation de protection de la nature." },
  { sourceId: "greenpeace-fr", name: "Greenpeace France", type: "ong", presentation: "Organisation environnementale menant des campagnes, dont sur l'agriculture et l'alimentation." },
  { sourceId: "fne", name: "France Nature Environnement", type: "ong", presentation: "Fédération d'associations de protection de la nature et de l'environnement." },
  { sourceId: "generations-futures", name: "Générations Futures", type: "ong", presentation: "Association centrée sur les pesticides et les perturbateurs endocriniens." },
  { sourceId: "rac", name: "Réseau Action Climat", type: "ong", presentation: "Fédération d'associations sur le climat." },
  { sourceId: "sol", name: "SOL — Alternatives agroécologiques et solidaires", type: "ong", presentation: "Association de solidarité internationale et d'agroécologie." },
  { sourceId: "avsf", name: "Agronomes et vétérinaires sans frontières", type: "ong", presentation: "ONG de coopération internationale auprès des agricultures paysannes." },
  { sourceId: "ccfd", name: "CCFD-Terre Solidaire", type: "ong", presentation: "ONG de solidarité internationale (souveraineté alimentaire, développement)." },
  { sourceId: "humanite-biodiversite", name: "Humanité et Biodiversité", type: "ong", presentation: "Association de protection de la biodiversité." },
  { sourceId: "amis-terre", name: "Les Amis de la Terre France", type: "ong", presentation: "Association écologiste membre du réseau international Friends of the Earth." },
];

export const ORG_TYPE_LABELS: Record<Organisation["type"], string> = {
  syndicat: "Syndicats agricoles",
  professionnelle: "Organisations professionnelles",
  cooperation: "Coopération",
  ong: "ONG et associations",
};

export function orgUrl(o: Organisation) {
  return getSource(o.sourceId)?.url ?? "#";
}

export const ORGANISATIONS_ARTICLE: Article = {
  id: "organisations",
  sectionId: "organisations",
  title: "Syndicats et organisations",
  url: "/organisations",
  blocks: [
    {
      id: "representativite",
      heading: "Représentativité syndicale",
      nature: "juridique",
      body: "En France, la représentativité des syndicats agricoles est mesurée par les **élections aux chambres d'agriculture**, organisées tous les six ans. Les dernières ont eu lieu en janvier 2025 ; les résultats officiels sont publiés par le ministère de l'Agriculture et les chambres d'agriculture. AgriTerre ne reproduit pas ces résultats sans lien vers la publication officielle.",
    },
    {
      id: "methode",
      heading: "Comment AgriTerre présente les positions",
      body: "- Chaque position est rattachée à une **déclaration publique datée** (communiqué, motion de congrès, dossier, audition parlementaire), issue de la source primaire de l'organisation.\n- Une déclaration individuelle d'un responsable n'est pas présentée comme la position officielle de l'organisation.\n- Les positions évoluent : la date compte.\n- Aucune organisation n'est favorisée ; les débats sont présentés avec plusieurs points de vue.\n\nL'assistant de la rubrique peut rechercher les publications **sur les sites officiels des organisations** (recherche web limitée à leurs domaines) et cite chaque source.",
    },
  ],
  sources: [ref("chambres-agriculture", "élections professionnelles"), ref("agriculture-gouv")],
};

export const REVENDICATIONS_ARTICLE: Article = {
  id: "revendications",
  sectionId: "revendications",
  title: "Revendications et débats",
  url: "/revendications",
  blocks: [
    {
      id: "principe",
      heading: "Principe",
      body: "Cette rubrique recense les **revendications** portées par les organisations agricoles, environnementales et de consommateurs, les **réponses publiques** (annonces, textes adoptés) et leur **statut** (annonce, proposition, texte en discussion, texte adopté, en vigueur). Une annonce gouvernementale n'est jamais présentée comme une loi.",
    },
    {
      id: "themes",
      heading: "Grands thèmes de débat",
      nature: "debat",
      body: "- Revenu agricole et prix (lois EGalim, négociations commerciales)\n- Simplification administrative et contrôles\n- Produits phytosanitaires et alternatives\n- Eau : stockage, partage, qualité\n- Accords commerciaux (dont UE-Mercosur) et concurrence\n- Installation, transmission, foncier\n- Climat, biodiversité et PAC\n- Bien-être animal\n- Protection sociale et retraites agricoles",
    },
    {
      id: "etat",
      heading: "État de la base",
      body: "La base des revendications sourcées est **vide à ce jour** : elle se remplit uniquement à partir de déclarations publiques vérifiées (table `organization_statements` et `agricultural_demands`), saisies par l'équipe éditoriale depuis l'administration. Aucune revendication n'est générée automatiquement. En attendant, l'assistant de la rubrique peut rechercher et citer les publications officielles des organisations.",
    },
  ],
  sources: [ref("agriculture-gouv"), ref("assemblee"), ref("senat"), ref("legifrance")],
};

export const INSTITUTIONS_ARTICLE: Article = {
  id: "institutions",
  sectionId: "institutions",
  title: "Institutions et politiques",
  url: "/institutions",
  blocks: [
    {
      id: "decision",
      heading: "Qui décide ?",
      nature: "juridique",
      body: "- **Union européenne** : la Commission propose, le Parlement européen et le Conseil (ministres des États) adoptent les règlements et directives (PAC, normes sanitaires, environnement, commerce).\n- **France** : le Parlement vote les lois (Assemblée nationale, Sénat), le Gouvernement prend les décrets et arrêtés, les services de l'État les appliquent (DRAAF, DDT, préfets).\n- **Collectivités** : les Régions gèrent une partie des fonds du second pilier de la PAC (FEADER) depuis 2023 pour les mesures non surfaciques.\n\nUn règlement européen s'applique directement ; une directive doit être transposée en droit national.",
    },
    {
      id: "statuts",
      heading: "Statut d'un texte",
      body: "AgriTerre distingue toujours : **annonce** · **proposition** (projet ou proposition de loi, proposition de la Commission) · **texte en discussion** · **texte adopté** · **texte promulgué / publié** · **en vigueur** · **abrogé**. Les textes font foi dans leur version publiée sur Légifrance ou EUR-Lex.",
    },
  ],
  sources: [ref("legifrance"), ref("eurlex"), ref("agriculture-gouv"), ref("assemblee"), ref("senat")],
};
