import { ref } from "@/content/encyclopedie/schema";
import type { SourceRef } from "@/lib/types";

/**
 * Métiers et formations. Descriptions générales ; les fiches officielles détaillées
 * (salaires, débouchés, établissements) sont sur l'ONISEP, France Travail et Chlorofil.
 * Aucun lien Parcoursup vers une formation précise n'est fabriqué : seule l'URL racine officielle est utilisée.
 */

export type Interest = "vivant" | "plein-air" | "technique" | "sciences" | "gestion" | "conseil" | "environnement" | "alimentation";

export const INTEREST_LABELS: Record<Interest, string> = {
  vivant: "Travailler avec les animaux ou les plantes",
  "plein-air": "Être dehors",
  technique: "Machines, mécanique, numérique",
  sciences: "Sciences et recherche",
  gestion: "Gérer, entreprendre",
  conseil: "Conseiller, transmettre",
  environnement: "Protéger l'environnement",
  alimentation: "Transformer, alimentation",
};

export interface Metier {
  slug: string;
  name: string;
  famille: string;
  description: string;
  acces: string;
  interests: Interest[];
}

export const METIERS: Metier[] = [
  { slug: "agriculteur-grandes-cultures", name: "Agriculteur / agricultrice en grandes cultures", famille: "Production", description: "Cultive céréales, oléagineux, protéagineux : choix des cultures, semis, fertilisation, protection, récolte, commercialisation, gestion de l'exploitation.", acces: "Bac pro CGEA, BTSA (ACSE, APV), BPREA pour les adultes ; capacité professionnelle agricole requise pour certaines aides à l'installation.", interests: ["vivant", "plein-air", "technique", "gestion"] },
  { slug: "eleveur", name: "Éleveur / éleveuse", famille: "Production", description: "Soigne, nourrit et fait se reproduire les animaux (bovins, ovins, porcs, volailles…), produit lait, viande ou œufs, gère les fourrages et l'exploitation.", acces: "CAPa, Bac pro CGEA, BTSA ACSE ou Productions animales, BPREA.", interests: ["vivant", "plein-air", "gestion"] },
  { slug: "maraicher", name: "Maraîcher / maraîchère", famille: "Production", description: "Produit des légumes en plein champ ou sous abri, souvent en vente directe.", acces: "CAPa, Bac pro productions horticoles, BTSA Production horticole, BPREA.", interests: ["vivant", "plein-air", "gestion"] },
  { slug: "viticulteur", name: "Viticulteur / viticultrice", famille: "Production", description: "Cultive la vigne et, souvent, vinifie et commercialise le vin.", acces: "Bac pro Conduite et gestion de l'entreprise vitivinicole, BTSA Viticulture-œnologie.", interests: ["vivant", "plein-air", "alimentation"] },
  { slug: "arboriculteur", name: "Arboriculteur / arboricultrice", famille: "Production", description: "Produit des fruits : taille, protection des vergers, récolte, conservation.", acces: "Bac pro, BTSA Production horticole, BPREA.", interests: ["vivant", "plein-air"] },
  { slug: "salarie-agricole", name: "Ouvrier / ouvrière agricole", famille: "Production", description: "Participe aux travaux des cultures ou de l'élevage au sein d'une exploitation, d'un groupement d'employeurs ou d'une CUMA.", acces: "CAPa, Bac pro ; nombreuses formations courtes et contrats en alternance.", interests: ["vivant", "plein-air", "technique"] },
  { slug: "technicien-cultures", name: "Technicien / technicienne cultures", famille: "Conseil", description: "Conseille les agriculteurs sur les itinéraires techniques, mène des essais, suit les parcelles (coopérative, négoce, chambre d'agriculture).", acces: "BTSA APV ou ACSE, licence professionnelle, BUT.", interests: ["vivant", "plein-air", "conseil", "sciences"] },
  { slug: "conseiller-elevage", name: "Conseiller / conseillère en élevage", famille: "Conseil", description: "Accompagne les éleveurs sur l'alimentation, la reproduction, le contrôle laitier, la santé du troupeau.", acces: "BTSA Productions animales, licence professionnelle, ingénieur.", interests: ["vivant", "conseil"] },
  { slug: "conseiller-installation", name: "Conseiller / conseillère installation-transmission", famille: "Conseil", description: "Accompagne les projets d'installation et de transmission des exploitations.", acces: "BTSA ACSE, licence, master, ingénieur.", interests: ["conseil", "gestion"] },
  { slug: "mecanicien-agricole", name: "Mécanicien / mécanicienne en machinisme agricole", famille: "Agroéquipement", description: "Entretient, répare et règle tracteurs, moissonneuses, robots et équipements électroniques.", acces: "CAP, Bac pro Maintenance des matériels agricoles, BTS Techniques et services en matériels agricoles.", interests: ["technique"] },
  { slug: "conducteur-engins", name: "Conducteur / conductrice d'engins agricoles", famille: "Agroéquipement", description: "Réalise les travaux agricoles avec des machines, souvent en entreprise de travaux agricoles ou en CUMA.", acces: "CAPa, Bac pro Agroéquipement, CS tracteurs et machines agricoles.", interests: ["technique", "plein-air"] },
  { slug: "technicien-agriculture-precision", name: "Technicien / technicienne en agriculture de précision", famille: "Agroéquipement", description: "Paramètre le guidage, les capteurs, les cartes de modulation et accompagne l'usage des données.", acces: "BTSA Génie des équipements agricoles, licence professionnelle, ingénieur.", interests: ["technique", "sciences", "conseil"] },
  { slug: "ingenieur-agronome", name: "Ingénieur / ingénieure agronome", famille: "Recherche et ingénierie", description: "Conçoit et évalue des systèmes agricoles, dirige des projets dans les filières, l'environnement, l'agroalimentaire ou le conseil.", acces: "Écoles d'ingénieurs agronomes (concours après classes préparatoires BCPST, BTSA, licence, ou recrutement post-bac selon les écoles).", interests: ["sciences", "gestion", "environnement"] },
  { slug: "chercheur-agronomie", name: "Chercheur / chercheuse en agronomie", famille: "Recherche et ingénierie", description: "Mène des recherches (génétique, écologie, sols, santé animale…) dans un organisme public ou privé.", acces: "Master puis doctorat ; recrutement par concours dans les organismes publics (INRAE, CIRAD…).", interests: ["sciences", "environnement"] },
  { slug: "veterinaire-rural", name: "Vétérinaire rural", famille: "Santé animale", description: "Soigne les animaux d'élevage, assure le suivi sanitaire des troupeaux et participe à la santé publique vétérinaire.", acces: "Écoles nationales vétérinaires (accès post-bac via Parcoursup ou concours selon les voies).", interests: ["vivant", "sciences"] },
  { slug: "inseminateur", name: "Inséminateur / inséminatrice", famille: "Santé animale", description: "Réalise les inséminations artificielles et conseille sur la génétique du troupeau.", acces: "BTSA Productions animales, certificat d'aptitude spécifique.", interests: ["vivant", "conseil"] },
  { slug: "technicien-environnement", name: "Technicien / technicienne gestion et protection de la nature", famille: "Environnement", description: "Suit les milieux naturels, accompagne des pratiques agricoles favorables à la biodiversité et à l'eau.", acces: "BTSA Gestion et protection de la nature, BTSA Gestion et maîtrise de l'eau.", interests: ["environnement", "plein-air", "conseil"] },
  { slug: "technicien-qualite", name: "Technicien / technicienne qualité en agroalimentaire", famille: "Agroalimentaire", description: "Contrôle la qualité et la sécurité des aliments, de la matière première au produit fini.", acces: "BTSA Sciences et technologies des aliments, BUT Génie biologique, licence professionnelle.", interests: ["alimentation", "sciences"] },
  { slug: "commercial-agricole", name: "Technico-commercial / technico-commerciale agricole", famille: "Commerce", description: "Vend semences, aliments, matériels ou services aux agriculteurs en apportant un conseil technique.", acces: "BTSA Technico-commercial, licence professionnelle.", interests: ["conseil", "gestion"] },
  { slug: "enseignant-agricole", name: "Enseignant / enseignante en lycée agricole", famille: "Enseignement", description: "Enseigne les disciplines techniques ou générales dans l'enseignement agricole public ou privé.", acces: "Concours du ministère de l'Agriculture (CAPESA, CAPETA, PLPA) après un master pour la plupart des disciplines.", interests: ["conseil", "sciences"] },
  { slug: "paysagiste", name: "Jardinier / jardinière paysagiste", famille: "Aménagement", description: "Crée et entretient espaces verts, parcs et jardins.", acces: "CAPa Jardinier paysagiste, Bac pro Aménagements paysagers, BTSA Aménagements paysagers.", interests: ["vivant", "plein-air"] },
  { slug: "forestier", name: "Technicien / technicienne forestier", famille: "Forêt", description: "Gère les forêts : inventaires, plans de gestion, travaux sylvicoles, vente de bois.", acces: "Bac pro Forêt, BTSA Gestion forestière.", interests: ["environnement", "plein-air"] },
];

export interface Diplome {
  name: string;
  niveau: string;
  duree: string;
  description: string;
}

export const DIPLOMES: Diplome[] = [
  { name: "CAPa (certificat d'aptitude professionnelle agricole)", niveau: "Niveau 3", duree: "2 ans après la 3e", description: "Formation d'ouvrier qualifié : productions agricoles, jardinier paysagiste, métiers de l'agriculture, services aux personnes en milieu rural…" },
  { name: "Bac professionnel agricole", niveau: "Niveau 4", duree: "3 ans après la 3e", description: "Conduite et gestion de l'entreprise agricole (CGEA), agroéquipement, productions horticoles, aménagements paysagers, forêt, laboratoire contrôle qualité, vigne et vin…" },
  { name: "Bac technologique STAV", niveau: "Niveau 4", duree: "3 ans (seconde générale et technologique puis 1re-terminale)", description: "Sciences et technologies de l'agronomie et du vivant, ouvert vers les BTSA, BUT et licences." },
  { name: "BPREA (brevet professionnel responsable d'entreprise agricole)", niveau: "Niveau 4", duree: "Variable, en formation adulte", description: "Diplôme de référence pour les adultes qui veulent s'installer ; donne la capacité professionnelle agricole." },
  { name: "BTSA (brevet de technicien supérieur agricole)", niveau: "Niveau 5", duree: "2 ans après le bac", description: "Spécialités : ACSE, Agronomie et cultures durables, Productions animales, Viticulture-œnologie, Gestion et protection de la nature, Sciences et technologies des aliments, Génie des équipements agricoles, Technico-commercial, Aménagements paysagers…" },
  { name: "Licence professionnelle / BUT", niveau: "Niveau 6", duree: "3 ans après le bac (BUT) ou 1 an après bac+2 (licence pro)", description: "Spécialisations en conseil, agroéquipement, qualité, agroécologie, gestion d'entreprise agricole." },
  { name: "Diplôme d'ingénieur agronome / agricole", niveau: "Niveau 7", duree: "5 ans après le bac", description: "Écoles publiques sous tutelle du ministère de l'Agriculture et écoles privées ; accès par classes préparatoires, concours après BTSA/BUT/licence, ou post-bac selon les écoles." },
  { name: "Diplôme d'État de docteur vétérinaire", niveau: "Niveau 7", duree: "6 ans après le bac (voie post-bac)", description: "Quatre écoles nationales vétérinaires publiques et une école privée." },
];

export const ORIENTATION_SOURCES: SourceRef[] = [ref("onisep"), ref("chlorofil", "enseignement agricole"), ref("parcoursup"), ref("francetravail", "fiches métiers ROME"), ref("francecompetences", "RNCP"), ref("apec")];

/** Seuls liens Parcoursup autorisés : racines officielles. */
export const PARCOURSUP_LINKS = {
  information: "https://www.parcoursup.gouv.fr",
  dossier: "https://dossier.parcoursup.fr",
};
