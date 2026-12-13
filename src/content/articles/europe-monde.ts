import { ref } from "@/content/encyclopedie/schema";
import type { Article } from "./types";

export const EUROPE_ARTICLE: Article = {
  id: "europe",
  sectionId: "europe",
  title: "Agriculture européenne",
  url: "/europe",
  blocks: [
    {
      id: "pac",
      heading: "La politique agricole commune (PAC)",
      nature: "juridique",
      body: "Créée en 1962, la PAC est l'une des plus anciennes politiques communes de l'Union européenne et l'un de ses premiers postes budgétaires. Elle repose sur deux piliers :\n\n- **Premier pilier** — financé par le FEAGA (Fonds européen agricole de garantie) : paiements directs aux agriculteurs et organisation commune des marchés (règlement (UE) n° 1308/2013).\n- **Second pilier** — financé par le FEADER (Fonds européen agricole pour le développement rural) et cofinancé par les États : installation, investissements, mesures agroenvironnementales et climatiques, agriculture biologique, zones défavorisées.\n\nLes montants par État et par bénéficiaire sont publiés par la Commission européenne et, pour la France, sur le site de transparence des aides géré par l'ASP.",
    },
    {
      id: "pac-2023",
      heading: "La PAC 2023-2027",
      nature: "juridique",
      body: "Depuis le 1er janvier 2023, chaque État met en œuvre la PAC à travers un **plan stratégique national** (PSN) approuvé par la Commission (règlement (UE) 2021/2115). Principaux éléments :\n\n- **Conditionnalité renforcée** : respect d'exigences réglementaires et de bonnes conditions agricoles et environnementales (BCAE) pour recevoir les aides.\n- **Éco-régimes** : paiement du premier pilier pour des pratiques favorables au climat et à l'environnement.\n- **Conditionnalité sociale** : respect de règles de droit du travail.\n- **Paiement redistributif** et aide aux jeunes agriculteurs.\n\nEn 2024, à la suite des mobilisations agricoles, l'Union a adopté une simplification de certaines BCAE et des contrôles (règlement (UE) 2024/1468). Vérifier les règles applicables à une campagne donnée auprès du ministère de l'Agriculture.",
    },
    {
      id: "apres-2027",
      heading: "La PAC après 2027",
      nature: "proposition",
      body: "En juillet 2025, la Commission européenne a présenté ses propositions pour le cadre financier pluriannuel 2028-2034, qui modifient profondément l'architecture budgétaire de la PAC (fonds regroupés dans des plans nationaux et régionaux, avec un montant minimal réservé au soutien au revenu agricole). **Il s'agit de propositions** soumises à la négociation entre États membres et Parlement européen : aucune n'est adoptée tant que les textes ne sont pas publiés au Journal officiel de l'UE. Suivre l'avancement sur le site de la Commission et sur EUR-Lex.",
    },
    {
      id: "pacte-vert",
      heading: "Pacte vert, environnement et agriculture",
      nature: "debat",
      body: "Le Pacte vert (2019) et la stratégie « De la ferme à la table » (2020) ont fixé des objectifs indicatifs (réduction des pesticides et des engrais, part de surfaces en bio). Ces objectifs figurent dans des **communications** de la Commission, qui ne sont pas juridiquement contraignantes par elles-mêmes.\n\n- Le **règlement sur la restauration de la nature** (règlement (UE) 2024/1991) a été adopté en 2024.\n- La proposition de **règlement sur l'utilisation durable des pesticides** (SUR) a été retirée par la Commission en 2024 : la directive 2009/128/CE reste le cadre en vigueur.\n- Les nouvelles techniques génomiques (NGT) font l'objet d'une proposition de règlement (2023) : voir [Comparateurs — OGM](/comparateurs/ogm).",
    },
    {
      id: "commerce",
      heading: "Commerce et accords",
      nature: "debat",
      body: "L'Union négocie les accords commerciaux pour ses États membres. L'accord UE-Mercosur, dont la négociation a été conclue fin 2024, fait l'objet de vifs débats dans le monde agricole ; son processus de signature et de ratification doit être vérifié sur le site de la Commission (DG Commerce) et du Conseil avant toute affirmation sur son entrée en vigueur.",
    },
    {
      id: "donnees",
      heading: "Données européennes",
      body: "Les statistiques agricoles harmonisées sont publiées par **Eurostat** (production, structure des exploitations, prix, comptes économiques). Les indicateurs de la PAC sont publiés par la DG AGRI. AgriTerre affiche en direct les séries de la Banque mondiale pour les États membres dans [Chiffres](/chiffres) et [Comparateurs](/comparateurs).",
    },
  ],
  sources: [ref("ec-agri"), ref("eurlex", "règlements (UE) 2021/2115, 1308/2013, 2024/1468, 2024/1991"), ref("eurostat"), ref("europarl"), ref("eu-cap-network"), ref("agriculture-gouv", "PSN France")],
};

export const EU_MEMBERS = ["AUT","BEL","BGR","HRV","CYP","CZE","DNK","EST","FIN","FRA","DEU","GRC","HUN","IRL","ITA","LVA","LTU","LUX","MLT","NLD","POL","PRT","ROU","SVK","SVN","ESP","SWE"];

export interface CountryProfile {
  iso3: string;
  name: string;
  continent: "Europe" | "Amérique du Nord" | "Amérique latine" | "Asie" | "Afrique" | "Océanie";
  summary: string;
}

/** Profils qualitatifs ; les chiffres sont chargés en direct depuis la Banque mondiale. */
export const COUNTRIES: CountryProfile[] = [
  { iso3: "FRA", name: "France", continent: "Europe", summary: "Agriculture diversifiée, grand exportateur de céréales, vins et spiritueux, produits laitiers ; voir la rubrique France." },
  { iso3: "DEU", name: "Allemagne", continent: "Europe", summary: "Grand producteur laitier et porcin de l'UE, céréales, colza, betterave ; forte industrie agroalimentaire." },
  { iso3: "ESP", name: "Espagne", continent: "Europe", summary: "Fruits et légumes, huile d'olive, vigne, élevage porcin ; forte irrigation et enjeux de sécheresse." },
  { iso3: "ITA", name: "Italie", continent: "Europe", summary: "Vins, huile d'olive, fruits et légumes, riz, fromages et charcuteries sous indication géographique." },
  { iso3: "POL", name: "Pologne", continent: "Europe", summary: "Nombreuses exploitations, céréales, pommes, volailles, produits laitiers." },
  { iso3: "NLD", name: "Pays-Bas", continent: "Europe", summary: "Agriculture très intensive, horticulture sous serre, élevage laitier ; grand exportateur agroalimentaire en valeur." },
  { iso3: "GBR", name: "Royaume-Uni", continent: "Europe", summary: "Céréales, élevage ; politique agricole nationale depuis la sortie de l'UE (paiements pour biens publics environnementaux)." },
  { iso3: "UKR", name: "Ukraine", continent: "Europe", summary: "Sols noirs (tchernozioms) très fertiles, grand exportateur de céréales et d'huile de tournesol ; agriculture fortement affectée par la guerre depuis 2022." },
  { iso3: "RUS", name: "Russie", continent: "Europe", summary: "Premier exportateur mondial de blé selon les bilans récents (vérifier les données FAO/USDA), immenses surfaces céréalières." },
  { iso3: "USA", name: "États-Unis", continent: "Amérique du Nord", summary: "Premier producteur mondial de maïs, grand producteur de soja et de viande ; cultures génétiquement modifiées très répandues ; politique agricole fixée par le Farm Bill." },
  { iso3: "CAN", name: "Canada", continent: "Amérique du Nord", summary: "Céréales, canola (colza), légumineuses ; système de gestion de l'offre pour le lait, les œufs et la volaille." },
  { iso3: "MEX", name: "Mexique", continent: "Amérique du Nord", summary: "Berceau du maïs ; fruits et légumes exportés (avocat), agriculture familiale importante." },
  { iso3: "BRA", name: "Brésil", continent: "Amérique latine", summary: "Grand exportateur de soja, de viande, de sucre, de café et de jus d'orange ; enjeux de déforestation en Amazonie et dans le Cerrado." },
  { iso3: "ARG", name: "Argentine", continent: "Amérique latine", summary: "Soja, maïs, blé, viande bovine ; semis direct très répandu." },
  { iso3: "CHN", name: "Chine", continent: "Asie", summary: "Premier producteur agricole mondial en valeur, nourrit une grande part de la population mondiale avec une part limitée des terres arables ; grand importateur de soja." },
  { iso3: "IND", name: "Inde", continent: "Asie", summary: "Très nombreuses petites exploitations, riz, blé, lait (premier producteur mondial), légumineuses ; part élevée de l'emploi agricole." },
  { iso3: "JPN", name: "Japon", continent: "Asie", summary: "Riz, agriculture à petite échelle, population agricole vieillissante, forte dépendance aux importations." },
  { iso3: "IDN", name: "Indonésie", continent: "Asie", summary: "Riz, huile de palme (premier producteur mondial), cacao, café ; enjeux de déforestation." },
  { iso3: "NGA", name: "Nigeria", continent: "Afrique", summary: "Manioc, igname, maïs, sorgho ; agriculture majoritairement familiale et pluviale." },
  { iso3: "ZAF", name: "Afrique du Sud", continent: "Afrique", summary: "Agriculture duale (commerciale et familiale), maïs, agrumes, vins, élevage." },
  { iso3: "KEN", name: "Kenya", continent: "Afrique", summary: "Thé, horticulture et fleurs coupées exportées, élevage pastoral, petites exploitations." },
  { iso3: "AUS", name: "Australie", continent: "Océanie", summary: "Blé, laine, viande bovine et ovine ; climat sec, sécheresses récurrentes, grand exportateur." },
];

export const MONDE_ARTICLE: Article = {
  id: "monde",
  sectionId: "monde",
  title: "Agriculture mondiale",
  url: "/monde",
  blocks: [
    {
      id: "panorama",
      heading: "Panorama",
      body: "L'agriculture occupe une part importante des terres émergées et emploie une part considérable de la population active mondiale, surtout dans les pays à faible revenu. Les chiffres à jour (surfaces, emploi, production, sous-alimentation) sont publiés par la **FAO** (FAOSTAT, rapports SOFI) et la **Banque mondiale**, que AgriTerre interroge en direct dans [Chiffres](/chiffres).",
    },
    {
      id: "securite",
      heading: "Sécurité alimentaire",
      body: "Le rapport annuel *L'État de la sécurité alimentaire et de la nutrition dans le monde* (SOFI), publié par la FAO, le FIDA, l'UNICEF, le PAM et l'OMS, est la référence sur la faim dans le monde. L'objectif de développement durable n° 2 des Nations unies vise à éliminer la faim d'ici 2030.",
    },
    {
      id: "systemes",
      heading: "Diversité des systèmes",
      body: "Des grandes exploitations mécanisées d'Amérique et d'Océanie aux petites exploitations familiales d'Asie et d'Afrique subsaharienne, en passant par le pastoralisme des zones sèches, les systèmes agricoles du monde sont extrêmement variés. Les petites exploitations familiales représentent la grande majorité des exploitations dans le monde selon la FAO.",
    },
    {
      id: "commerce",
      heading: "Commerce international",
      body: "Les échanges agricoles sont encadrés par l'**Organisation mondiale du commerce** (accord sur l'agriculture de 1994) et par des accords régionaux. Les normes alimentaires internationales sont élaborées par le **Codex Alimentarius** (FAO/OMS). Les parts de l'alimentaire dans les exportations et importations de marchandises par pays sont disponibles dans [Chiffres](/chiffres).",
    },
    {
      id: "climat",
      heading: "Climat",
      nature: "fait",
      body: "Le GIEC (rapport spécial sur le changement climatique et les terres, 2019 ; sixième rapport d'évaluation) documente à la fois la contribution des systèmes agricoles et alimentaires aux émissions de gaz à effet de serre et leur vulnérabilité au changement climatique. Les émissions agricoles de méthane, de protoxyde d'azote et de CO₂ par pays sont consultables dans [Chiffres](/chiffres).",
    },
  ],
  sources: [ref("fao"), ref("faostat"), ref("worldbank-data"), ref("wto"), ref("codex"), ref("ipcc"), ref("ifad"), ref("wfp")],
};

export interface InternationalOrg {
  sourceId: string;
  acronym: string;
  role: string;
}

export const INTERNATIONAL_ORGS: InternationalOrg[] = [
  { sourceId: "fao", acronym: "FAO", role: "Organisation des Nations unies pour l'alimentation et l'agriculture (Rome, 1945) : statistiques, normes, appui technique, lutte contre la faim." },
  { sourceId: "ifad", acronym: "FIDA", role: "Fonds international de développement agricole : prêts et dons pour l'agriculture paysanne des pays en développement." },
  { sourceId: "wfp", acronym: "PAM", role: "Programme alimentaire mondial : aide alimentaire d'urgence." },
  { sourceId: "wto", acronym: "OMC", role: "Organisation mondiale du commerce : règles du commerce international, accord sur l'agriculture." },
  { sourceId: "worldbank", acronym: "Banque mondiale", role: "Financement du développement et données (Indicateurs du développement dans le monde)." },
  { sourceId: "oecd", acronym: "OCDE", role: "Analyses des politiques agricoles, Perspectives agricoles OCDE-FAO." },
  { sourceId: "codex", acronym: "Codex", role: "Commission du Codex Alimentarius (FAO/OMS) : normes alimentaires internationales." },
  { sourceId: "cgiar", acronym: "CGIAR", role: "Partenariat mondial de centres de recherche agricole internationale." },
  { sourceId: "unep", acronym: "PNUE", role: "Programme des Nations unies pour l'environnement." },
  { sourceId: "ipcc", acronym: "GIEC", role: "Groupe d'experts intergouvernemental sur l'évolution du climat : évaluation de la littérature scientifique." },
  { sourceId: "who", acronym: "OMS", role: "Organisation mondiale de la santé : nutrition, sécurité sanitaire des aliments, résistance aux antimicrobiens." },
  { sourceId: "ilo", acronym: "OIT", role: "Organisation internationale du travail : conditions de travail agricole." },
];
