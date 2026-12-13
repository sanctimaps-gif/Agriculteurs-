import { ref } from "@/content/encyclopedie/schema";
import type { Article } from "./types";

export interface Region {
  slug: string;
  name: string;
  type: "metropole" | "outre-mer";
  productions: string;
}

/** Spécialisations qualitatives (sans chiffres) ; les données chiffrées : Agreste, mémentos régionaux des DRAAF. */
export const REGIONS: Region[] = [
  { slug: "auvergne-rhone-alpes", name: "Auvergne-Rhône-Alpes", type: "metropole", productions: "Élevage bovin lait et viande en montagne (nombreux fromages AOP : saint-nectaire, cantal, reblochon, beaufort…), vignobles (Beaujolais, vallée du Rhône, Savoie), fruits de la vallée du Rhône, céréales en plaine." },
  { slug: "bourgogne-franche-comte", name: "Bourgogne-Franche-Comté", type: "metropole", productions: "Grandes cultures, élevage charolais, vignobles de Bourgogne et du Jura, filière comté (AOP) en Franche-Comté." },
  { slug: "bretagne", name: "Bretagne", type: "metropole", productions: "Région majeure pour l'élevage porcin, avicole et laitier ; légumes de plein champ (choux-fleurs, artichauts) ; industrie agroalimentaire très développée." },
  { slug: "centre-val-de-loire", name: "Centre-Val de Loire", type: "metropole", productions: "Grandes cultures (Beauce : blé, orge, colza), vignobles du Val de Loire, fromages de chèvre (sainte-maure, crottin de Chavignol)." },
  { slug: "corse", name: "Corse", type: "metropole", productions: "Élevage ovin et caprin, charcuterie, clémentines, vigne, châtaignes, huile d'olive." },
  { slug: "grand-est", name: "Grand Est", type: "metropole", productions: "Grandes cultures, betterave, vignobles de Champagne et d'Alsace, élevage laitier en Lorraine et dans les Vosges, houblon." },
  { slug: "hauts-de-france", name: "Hauts-de-France", type: "metropole", productions: "Grandes cultures, betterave sucrière, pomme de terre, lin textile, légumes industriels, élevage laitier." },
  { slug: "ile-de-france", name: "Île-de-France", type: "metropole", productions: "Grandes cultures dominantes (céréales, colza, betterave), maraîchage périurbain." },
  { slug: "normandie", name: "Normandie", type: "metropole", productions: "Élevage laitier (camembert, livarot, pont-l'évêque), lin textile, pommes à cidre (cidre, calvados), grandes cultures." },
  { slug: "nouvelle-aquitaine", name: "Nouvelle-Aquitaine", type: "metropole", productions: "Région agricole très diversifiée : vignobles (Bordeaux, Cognac), maïs, élevage bovin (limousine, blonde d'Aquitaine), caprins du Poitou, canards gras, fruits, forêt des Landes." },
  { slug: "occitanie", name: "Occitanie", type: "metropole", productions: "Vigne (premier vignoble en surface), blé dur, tournesol, élevage ovin lait (Roquefort), fruits et légumes, élevage en montagne." },
  { slug: "pays-de-la-loire", name: "Pays de la Loire", type: "metropole", productions: "Élevage (bovins, volailles), maraîchage nantais, horticulture et semences, vignobles (muscadet, Anjou, Saumur)." },
  { slug: "provence-alpes-cote-d-azur", name: "Provence-Alpes-Côte d'Azur", type: "metropole", productions: "Fruits et légumes, vignobles (Côtes de Provence), lavande et lavandin, riz de Camargue, élevage ovin transhumant, horticulture." },
  { slug: "guadeloupe", name: "Guadeloupe", type: "outre-mer", productions: "Canne à sucre (sucre, rhum agricole), banane, cultures vivrières." },
  { slug: "martinique", name: "Martinique", type: "outre-mer", productions: "Banane, canne à sucre et rhum agricole (AOC), cultures vivrières. Enjeu sanitaire de la pollution des sols au chlordécone, également en Guadeloupe." },
  { slug: "guyane", name: "Guyane", type: "outre-mer", productions: "Cultures vivrières, fruits et légumes, élevage, riz ; agriculture en développement rapide." },
  { slug: "la-reunion", name: "La Réunion", type: "outre-mer", productions: "Canne à sucre, fruits (ananas, letchis), vanille, géranium, élevage." },
  { slug: "mayotte", name: "Mayotte", type: "outre-mer", productions: "Agriculture vivrière familiale (jardin mahorais), ylang-ylang, vanille." },
];

export interface TimelineEvent {
  year: string;
  title: string;
  text: string;
  scope: "france" | "europe";
  sourceId: string;
}

export const FRANCE_TIMELINE: TimelineEvent[] = [
  { year: "1946", title: "Création de l'INRA et de la FNSEA", text: "Après-guerre, l'objectif est l'autosuffisance alimentaire : naissance de l'Institut national de la recherche agronomique et de la Fédération nationale des syndicats d'exploitants agricoles.", scope: "france", sourceId: "inrae" },
  { year: "1960-1962", title: "Lois d'orientation agricole", text: "Les lois de 1960 et 1962 organisent la modernisation : parité de revenu recherchée, SAFER, aides à l'installation, structures foncières.", scope: "france", sourceId: "legifrance" },
  { year: "1962", title: "Naissance de la PAC", text: "La politique agricole commune entre en vigueur dans la Communauté économique européenne : prix garantis, préférence communautaire, solidarité financière.", scope: "europe", sourceId: "ec-agri" },
  { year: "1984", title: "Quotas laitiers", text: "Pour maîtriser les excédents, la Communauté instaure des quotas de production laitière.", scope: "europe", sourceId: "ec-agri" },
  { year: "1992", title: "Réforme MacSharry", text: "Baisse des prix garantis compensée par des aides directes à l'hectare ou à la tête, jachère obligatoire.", scope: "europe", sourceId: "ec-agri" },
  { year: "1999", title: "Agenda 2000 et second pilier", text: "Le développement rural devient le « second pilier » de la PAC.", scope: "europe", sourceId: "ec-agri" },
  { year: "2003", title: "Découplage des aides", text: "Réforme dite Fischler : les aides sont en grande partie découplées de la production et soumises à la conditionnalité environnementale.", scope: "europe", sourceId: "ec-agri" },
  { year: "2014", title: "Loi d'avenir pour l'agriculture", text: "Introduit en droit français le projet agroécologique et les groupements d'intérêt économique et environnemental (GIEE).", scope: "france", sourceId: "legifrance" },
  { year: "2015", title: "Fin des quotas laitiers", text: "Le régime des quotas laitiers prend fin le 1er avril 2015.", scope: "europe", sourceId: "ec-agri" },
  { year: "2017", title: "Fin des quotas sucriers", text: "Le régime des quotas sucriers prend fin en octobre 2017.", scope: "europe", sourceId: "ec-agri" },
  { year: "2018", title: "Loi EGalim", text: "Loi pour l'équilibre des relations commerciales dans le secteur agricole et une alimentation saine et durable : construction du prix à partir des coûts de production, objectifs pour la restauration collective.", scope: "france", sourceId: "legifrance" },
  { year: "2020", title: "Création d'INRAE", text: "Fusion de l'INRA et de l'Irstea au 1er janvier 2020.", scope: "france", sourceId: "inrae" },
  { year: "2021", title: "Loi EGalim 2", text: "Renforce la contractualisation écrite et la non-négociabilité de la matière première agricole.", scope: "france", sourceId: "legifrance" },
  { year: "2023", title: "PAC 2023-2027", text: "Entrée en vigueur de la nouvelle PAC, mise en œuvre en France par un plan stratégique national (PSN) : éco-régime, conditionnalité renforcée.", scope: "europe", sourceId: "agriculture-gouv" },
  { year: "2024", title: "Mobilisations agricoles", text: "Mouvement de protestation des agriculteurs en France et dans plusieurs pays européens au cours de l'hiver 2023-2024 ; le gouvernement et la Commission annoncent des mesures de simplification. Les revendications de chaque organisation sont à consulter dans leurs propres publications.", scope: "europe", sourceId: "agriculture-gouv" },
  { year: "2025", title: "Loi d'orientation agricole", text: "Loi d'orientation pour la souveraineté alimentaire et agricole et le renouvellement des générations en agriculture (promulguée en mars 2025). Texte et décrets d'application à consulter sur Légifrance.", scope: "france", sourceId: "legifrance" },
  { year: "2025", title: "Loi « visant à lever les contraintes à l'exercice du métier d'agriculteur »", text: "Adoptée à l'été 2025, cette loi a fait l'objet d'une décision du Conseil constitutionnel qui en a censuré une partie, dont la disposition permettant de déroger à l'interdiction de certains néonicotinoïdes. Vérifier le texte promulgué sur Légifrance.", scope: "france", sourceId: "legifrance" },
];

export const FRANCE_ARTICLE: Article = {
  id: "france",
  sectionId: "france",
  title: "Agriculture française",
  url: "/france",
  blocks: [
    {
      id: "panorama",
      heading: "Panorama",
      body: "La France est l'un des premiers producteurs agricoles de l'Union européenne et l'un des principaux bénéficiaires de la PAC. Son agriculture est très diverse : grandes cultures des plaines du Nord et du Centre, élevages de l'Ouest et des montagnes, vignobles, arboriculture et maraîchage du Sud, productions tropicales des outre-mer.\n\nPour les chiffres (nombre d'exploitations, surfaces, production, emploi), AgriTerre renvoie aux sources officielles : **Agreste** (recensement agricole 2020, statistique agricole annuelle, Graph'Agri), l'**Insee** et **FranceAgriMer**. Les comparaisons internationales en direct sont disponibles dans [Chiffres](/chiffres) (Banque mondiale).",
    },
    {
      id: "modeles",
      heading: "Des modèles agricoles variés",
      body: "- **Exploitations familiales** individuelles ou en société (GAEC, EARL, SCEA) — la forme sociétaire progresse.\n- **Coopératives** : une grande partie des agriculteurs adhère à au moins une coopérative (collecte, approvisionnement, transformation).\n- **CUMA** : partage du matériel entre agriculteurs.\n- **Signes de qualité** : AOP, IGP, Label Rouge, agriculture biologique (gérés par l'INAO).\n- **Modes de production** : conventionnel, agriculture biologique, Haute valeur environnementale (HVE), agriculture de conservation des sols, agroforesterie.\n- **Circuits** : longs (coopératives, industrie, grande distribution, export) et courts (vente directe, AMAP, marchés).",
    },
    {
      id: "enjeux",
      heading: "Grands enjeux",
      nature: "debat",
      body: "- **Renouvellement des générations** : une part importante des exploitants approche de l'âge de la retraite (voir le recensement agricole 2020 d'Agreste).\n- **Revenu** : très variable selon les productions et les années (voir les comptes de l'agriculture de l'Insee et le Réseau d'information comptable agricole).\n- **Foncier** : prix, accès à la terre, artificialisation ; rôle des SAFER.\n- **Climat** : sécheresses, gels tardifs, adaptation des cultures, réduction des émissions.\n- **Eau** : partage de la ressource, qualité.\n- **Produits phytosanitaires** : plans Écophyto successifs, débats sur les alternatives.\n- **Souveraineté alimentaire** et balance commerciale agroalimentaire.\n\nSur ces sujets, les organisations professionnelles, syndicales et associatives ont des positions différentes : voir [Syndicats et organisations](/organisations) et [Revendications](/revendications).",
    },
    {
      id: "institutions",
      heading: "Qui fait quoi ?",
      body: "Le **ministère de l'Agriculture et de la Souveraineté alimentaire** définit la politique agricole nationale, appuyé par les DRAAF en région et les DDT(M) dans les départements. **FranceAgriMer** gère des aides et suit les marchés, l'**ASP** paie les aides de la PAC, l'**INAO** gère les signes de qualité, les **chambres d'agriculture** conseillent les agriculteurs et la **MSA** gère leur protection sociale. Détails : [Institutions](/institutions).",
    },
  ],
  sources: [ref("agriculture-gouv"), ref("agreste", "recensement agricole 2020, Graph'Agri"), ref("insee", "comptes de l'agriculture"), ref("franceagrimer"), ref("inao"), ref("legifrance")],
};
