import type { ContentLevel } from "@/lib/types";
import { ref } from "./schema";
import type { Fiche, FicheSection } from "./fiche";

/**
 * Fiches élevage. Connaissances zootechniques générales ; les effectifs et
 * productions chiffrés ne sont pas reproduits ici : ils renvoient aux séries
 * officielles (Agreste, FranceAgriMer, Eurostat, FAOSTAT).
 */

const D: ContentLevel = "decouverte";
const A: ContentLevel = "approfondissement";
const S: ContentLevel = "scientifique";
const P: ContentLevel = "professionnel";

const LABELS: Record<string, [string, ContentLevel[]]> = {
  presentation: ["Présentation", [D, A, S, P]],
  races: ["Races et types", [D, A, P]],
  alimentation: ["Alimentation", [D, A, S, P]],
  logement: ["Logement et conduite", [A, P]],
  reproduction: ["Reproduction", [A, S, P]],
  sante: ["Santé", [A, S, P]],
  bienEtre: ["Bien-être animal", [D, A, S, P]],
  productions: ["Productions", [D, A, P]],
  filiere: ["Filière et marché", [A, P]],
  environnement: ["Environnement", [D, A, S, P]],
  reglementation: ["Réglementation", [P]],
  chiffres: ["Chiffres", [A, P]],
};

const CHIFFRES =
  "AgriTerre ne reproduit pas d'effectifs ni de volumes sans source datée. Consultez Agreste (statistique agricole annuelle, recensements), FranceAgriMer (marchés) et, pour l'Europe et le monde, Eurostat et FAOSTAT.";

const BE_COMMUN =
  "Le cadre européen repose notamment sur la directive 98/58/CE (protection des animaux dans les élevages), complétée par des textes propres à certaines espèces, ainsi que sur les règlements relatifs au transport (CE n° 1/2005) et à l'abattage (CE n° 1099/2009). La Commission européenne a engagé une révision de cette législation : vérifier l'état d'avancement sur EUR-Lex avant toute affirmation.";

function sections(o: Partial<Record<keyof typeof LABELS, string>>): FicheSection[] {
  return Object.entries(o).map(([key, text]) => ({ key, label: LABELS[key][0], levels: LABELS[key][1], text: text as string }));
}

export const ELEVAGE: Fiche[] = [
  {
    slug: "bovins",
    name: "Bovins",
    subtitle: "Bos taurus — vaches laitières et allaitantes",
    category: "ruminants",
    status: "publie",
    summary:
      "Les bovins sont élevés pour le lait (vaches laitières) ou pour la viande (vaches allaitantes, qui nourrissent leur veau). Ce sont des ruminants : ils digèrent l'herbe grâce à leur estomac à plusieurs poches. La France possède le premier cheptel bovin de l'Union européenne.",
    sections: sections({
      presentation: "Ruminants domestiqués à partir de l'aurochs il y a environ 10 000 ans. Deux grandes orientations : le troupeau laitier, dont la production est collectée par des laiteries, et le troupeau allaitant, où les veaux tètent leur mère avant d'être engraissés ou vendus (broutards).",
      races: "Laitières : Prim'Holstein, Montbéliarde, Normande, Brune, Simmental, Abondance, Tarentaise. Allaitantes : Charolaise, Limousine, Blonde d'Aquitaine, Salers, Aubrac, Rouge des prés, Gasconne, Parthenaise. Croisements fréquents en élevage allaitant.",
      alimentation: "Ration à base de fourrages (herbe pâturée, foin, ensilage d'herbe ou de maïs) complétée par des concentrés (céréales, tourteaux) et des minéraux. Le rumen héberge des micro-organismes qui dégradent la cellulose et produisent des acides gras volatils… et du méthane (fermentation entérique).",
      logement: "Stabulation libre (logettes ou aire paillée) ou entravée (en recul), pâturage saisonnier ; traite en salle de traite ou par robot de traite pour les laitières.",
      reproduction: "Gestation d'environ 9 mois ; insémination artificielle très répandue (sélection génomique) ou monte naturelle. Une vache laitière vêle en général une fois par an pour relancer la lactation.",
      sante: "Mammites, boiteries, troubles métaboliques (cétose, fièvre de lait), maladies réglementées (tuberculose, brucellose, fièvre catarrhale ovine, dermatose nodulaire contagieuse). Suivi vétérinaire, plans de prophylaxie.",
      bienEtre: "Enjeux : accès au pâturage, confort des logettes, boiteries, écornage (douleur à prendre en charge), séparation précoce veau-mère en élevage laitier, transport des animaux. " + BE_COMMUN,
      productions: "Lait (consommation, beurre, crèmes, fromages dont de nombreux AOP), viande bovine, cuir.",
      filiere: "Collecte laitière par des coopératives et industriels privés, prix négocié (lois EGalim) ; viande via marchés aux bestiaux, coopératives, abattoirs. Interprofessions : CNIEL (lait), Interbev (viande).",
      environnement: "Émissions de méthane entérique et de protoxyde d'azote, gestion des effluents (nitrates, ammoniac) ; à l'inverse, entretien des prairies permanentes et des haies qui stockent du carbone et abritent une biodiversité importante. Les bilans dépendent fortement du système (herbager ou intensif).",
      reglementation: "Identification obligatoire (boucles auriculaires, passeport, Base de données nationale d'identification), traçabilité, police sanitaire, directive Nitrates, installations classées pour la protection de l'environnement (ICPE) au-delà de certains seuils. " + BE_COMMUN,
      chiffres: CHIFFRES,
    }),
    related: [
      { href: "/encyclopedie/cultures/prairies", label: "Prairies" },
      { href: "/encyclopedie/cultures/mais", label: "Maïs fourrage" },
      { href: "/environnement", label: "Élevage et climat" },
      { href: "/encyclopedie/materiel/robot-de-traite", label: "Robot de traite" },
    ],
    sources: [ref("idele"), ref("inrae"), ref("agreste"), ref("franceagrimer"), ref("anses", "santé animale"), ref("eurlex", "législation bien-être animal")],
  },
  {
    slug: "ovins",
    name: "Ovins",
    subtitle: "Ovis aries — moutons et brebis",
    category: "ruminants",
    status: "publie",
    summary: "Les moutons sont élevés pour la viande d'agneau, pour le lait de brebis (Roquefort, Ossau-Iraty…) et pour la laine. Ils valorisent des terres difficiles : montagnes, causses, landes.",
    sections: sections({
      presentation: "Petits ruminants domestiqués au Proche-Orient. Deux orientations principales en France : ovins viande (agneaux de boucherie) et ovins lait (fromages).",
      races: "Viande : Île-de-France, Charollais, Suffolk, Texel, Mérinos d'Arles, Limousine, Blanche du Massif central. Lait : Lacaune (bassin de Roquefort), Manech et Basco-béarnaise (Pyrénées), Corse.",
      alimentation: "Pâturage dominant, foin en hiver, compléments pour les brebis en lactation et les agneaux d'engraissement.",
      logement: "Bergeries, plein air, transhumance estivale en montagne ; gardiennage et chiens de protection dans les zones de présence du loup.",
      reproduction: "Gestation d'environ 5 mois ; reproduction saisonnée (photopériode) ; techniques de désaisonnement pour étaler la production.",
      sante: "Parasitisme gastro-intestinal (enjeu de résistance aux antiparasitaires), piétin, fièvre catarrhale ovine, tremblante (maladie à prions surveillée).",
      bienEtre: "Tonte, caudectomie, protection contre la prédation et les intempéries, conditions de transport. " + BE_COMMUN,
      productions: "Viande d'agneau, lait de brebis pour fromages, laine (faiblement valorisée aujourd'hui en France), entretien de l'espace (éco-pâturage).",
      filiere: "Interprofession Interbev ovins ; la France importe une part importante de la viande ovine qu'elle consomme (voir FranceAgriMer pour les chiffres).",
      environnement: "Entretien des milieux ouverts et prévention des incendies (sylvopastoralisme), émissions de méthane.",
      reglementation: "Identification électronique obligatoire des ovins, aides couplées ovines (PAC), mesures de protection des troupeaux contre la prédation.",
      chiffres: CHIFFRES,
    }),
    related: [{ href: "/encyclopedie/elevage/caprins", label: "Caprins" }, { href: "/alimentation", label: "Fromages et signes de qualité" }],
    sources: [ref("idele"), ref("inrae"), ref("agreste"), ref("franceagrimer")],
  },
  {
    slug: "caprins",
    name: "Caprins",
    subtitle: "Capra hircus — chèvres",
    category: "ruminants",
    status: "publie",
    summary: "Les chèvres sont surtout élevées pour leur lait, transformé en fromages (Sainte-Maure, Crottin de Chavignol, Rocamadour…). La France est l'un des premiers producteurs européens de lait de chèvre.",
    sections: sections({
      presentation: "Petit ruminant très ancien, adapté aux milieux secs et aux broussailles.",
      races: "Alpine et Saanen dominent ; races locales (Poitevine, Provençale, Pyrénéenne, Rove, Fossés) conservées par des programmes de sauvegarde.",
      alimentation: "Fourrages (foin, luzerne déshydratée, pâturage plus rare en système intensif) et concentrés ; la chèvre est sélective et aime brouter les arbustes.",
      logement: "Chèvreries en stabulation, accès au pâturage variable selon les systèmes ; traite deux fois par jour en général.",
      reproduction: "Gestation d'environ 5 mois ; saisonnalité marquée, désaisonnement possible.",
      sante: "Arthrite-encéphalite caprine (CAEV), paratuberculose, mammites, parasitisme.",
      bienEtre: "Écornage, devenir des chevreaux mâles (peu valorisés), accès à l'extérieur. " + BE_COMMUN,
      productions: "Lait livré aux laiteries ou transformé à la ferme (fromages fermiers), viande de chevreau.",
      filiere: "Interprofession ANICAP ; bassins principaux : Nouvelle-Aquitaine (Poitou), Centre-Val de Loire, Occitanie, Auvergne-Rhône-Alpes.",
      environnement: "Débroussaillage, entretien des espaces ; gestion des effluents.",
      reglementation: "Identification électronique, hygiène de la transformation fermière (paquet hygiène européen), cahiers des charges des AOP fromagères.",
      chiffres: CHIFFRES,
    }),
    related: [{ href: "/encyclopedie/elevage/ovins", label: "Ovins" }],
    sources: [ref("idele"), ref("inao", "AOP fromagères"), ref("agreste")],
  },
  {
    slug: "porcins",
    name: "Porcins",
    subtitle: "Sus scrofa domesticus — porcs",
    category: "monogastriques",
    status: "publie",
    summary: "Le porc est élevé pour sa viande (jambon, charcuterie, viande fraîche). En France, la Bretagne concentre une grande partie de la production. Le porc est un « monogastrique » : il a un seul estomac, comme nous.",
    sections: sections({
      presentation: "Domestiqué à partir du sanglier en plusieurs foyers (Proche-Orient, Chine). Les élevages se spécialisent en naisseurs, engraisseurs ou naisseurs-engraisseurs.",
      races: "Large White, Landrace, Piétrain, Duroc ; races locales (Porc Blanc de l'Ouest, Basque, Gascon, Corse, Cul noir limousin) souvent liées à des produits sous signe de qualité.",
      alimentation: "Aliments à base de céréales (blé, orge, maïs) et de tourteaux (soja, colza), fabriqués à la ferme ou par des fabricants d'aliments ; alimentation multiphase adaptée à l'âge pour limiter les rejets d'azote et de phosphore.",
      logement: "Bâtiments sur caillebotis ou sur paille ; élevages plein air minoritaires ; truies en groupes pendant une partie de la gestation (obligation européenne).",
      reproduction: "Gestation d'environ 3 mois, 3 semaines et 3 jours (environ 114 jours) ; insémination artificielle généralisée ; portées nombreuses.",
      sante: "Peste porcine africaine (maladie virale grave présente en Europe, absente de France à la date de rédaction : vérifier la situation sanitaire sur le site du ministère), SDRP, maladies respiratoires et digestives ; biosécurité essentielle. Réduction de l'usage des antibiotiques (plans Écoantibio).",
      bienEtre: "Enjeux : caudectomie et castration (la castration à vif sans anesthésie ni analgésie est interdite en France depuis 2022), cases de mise bas, densité, enrichissement du milieu. Texte spécifique : directive 2008/120/CE. " + BE_COMMUN,
      productions: "Viande fraîche, charcuteries et salaisons (dont produits IGP comme le Jambon de Bayonne).",
      filiere: "Marché du porc breton (cotation), groupements de producteurs, abattoirs-découpe ; forte exposition aux marchés mondiaux (Chine).",
      environnement: "Gestion des lisiers (nitrates, ammoniac, odeurs), en particulier dans les zones à forte densité d'élevages ; méthanisation des effluents ; dépendance au soja importé.",
      reglementation: "ICPE (déclaration, enregistrement ou autorisation selon la taille), directive Nitrates, directive sur les émissions industrielles pour les plus grands élevages, identification et traçabilité. " + BE_COMMUN,
      chiffres: CHIFFRES,
    }),
    related: [{ href: "/encyclopedie/cultures/soja", label: "Soja (alimentation animale)" }, { href: "/eau", label: "Qualité de l'eau" }],
    sources: [ref("ifip"), ref("inrae"), ref("agreste"), ref("agriculture-gouv", "situation sanitaire"), ref("eurlex", "directive 2008/120/CE")],
  },
  {
    slug: "volailles",
    name: "Volailles",
    subtitle: "Poulets, poules pondeuses, dindes, canards, pintades",
    category: "monogastriques",
    status: "publie",
    summary: "Les volailles sont élevées pour la viande (poulets, dindes, canards…) et pour les œufs (poules pondeuses). Les modes d'élevage vont du bâtiment fermé au plein air et au Label Rouge.",
    sections: sections({
      presentation: "Filière très diversifiée : poulet standard, poulet certifié, Label Rouge, bio, volailles festives, canards gras (foie gras) dans le Sud-Ouest, œufs de consommation.",
      races: "Souches commerciales sélectionnées (croissance rapide ou lente), races locales (Bresse, Gauloise, Coucou de Rennes…), canards mulards pour le gras.",
      alimentation: "Aliments composés à base de céréales et de tourteaux ; en Label Rouge, part minimale de céréales imposée par le cahier des charges.",
      logement: "Bâtiments (au sol, volières, cages aménagées pour les pondeuses), parcours extérieurs en plein air, Label Rouge et bio.",
      reproduction: "Filière pyramidale : sélection, multiplication, couvoirs, puis élevages de production.",
      sante: "Influenza aviaire hautement pathogène (épizooties récurrentes en Europe ; vaccination des canards engagée en France depuis 2023), salmonelles (contrôles obligatoires), coccidiose.",
      bienEtre: "Enjeux : densité, croissance rapide des poulets standard, élevage en cages des pondeuses, élimination des poussins mâles (interdite en France pour les pondeuses depuis 2023 avec des exceptions : vérifier le texte en vigueur), gavage. Textes spécifiques : directives 1999/74/CE (pondeuses) et 2007/43/CE (poulets de chair). " + BE_COMMUN,
      productions: "Viande de volaille, œufs (marquage du code de production 0 bio, 1 plein air, 2 au sol, 3 en cage), foie gras.",
      filiere: "Forte intégration (contrats entre éleveurs et organisations de production) ; part importante d'importations de poulet dans la restauration hors domicile (voir FranceAgriMer).",
      environnement: "Efficacité alimentaire élevée parmi les productions animales ; émissions d'ammoniac ; dépendance au soja importé.",
      reglementation: "Normes de commercialisation des œufs et viandes de volaille, mentions d'étiquetage réglementées, ICPE, plans de lutte contre l'influenza aviaire (mises à l'abri obligatoires selon le niveau de risque).",
      chiffres: CHIFFRES,
    }),
    related: [{ href: "/encyclopedie/elevage/porcins", label: "Porcins" }],
    sources: [ref("itavi"), ref("inrae"), ref("agreste"), ref("anses"), ref("eurlex")],
  },
  {
    slug: "equins",
    name: "Équins",
    subtitle: "Equus caballus — chevaux, poneys, ânes",
    category: "autres",
    status: "publie",
    summary: "Les chevaux sont élevés pour les courses, le sport, les loisirs, le travail et, plus rarement, la viande. La filière équine est rattachée à l'agriculture en France.",
    sections: sections({
      presentation: "Herbivores non ruminants (digestion dans le gros intestin). La filière regroupe élevage, sports équestres, courses hippiques et loisirs.",
      races: "Pur-sang, Trotteur français, Selle français, races de trait (Percheron, Comtois, Breton, Ardennais…), poneys, ânes (dont races locales menacées).",
      alimentation: "Fourrages (herbe, foin) indispensables, compléments selon l'activité.",
      logement: "Boxes, stabulations, pré ; besoins de mouvement et de contacts sociaux.",
      reproduction: "Gestation d'environ 11 mois ; insémination ou monte naturelle selon les stud-books.",
      sante: "Coliques, boiteries, maladies infectieuses (grippe équine, rhinopneumonie, artérite), parasitisme.",
      bienEtre: "Fin de vie et retraite des chevaux, conditions de transport, travail adapté.",
      productions: "Chevaux de sport, de course, de loisir, de travail (débardage, traction en viticulture et maraîchage), viande.",
      filiere: "Institut français du cheval et de l'équitation (IFCE), sociétés de courses, haras.",
      environnement: "Entretien des prairies, traction animale comme alternative ponctuelle à la mécanisation.",
      reglementation: "Identification obligatoire (puce, document d'identification, base SIRE), statut d'exclusion ou non de la chaîne alimentaire.",
      chiffres: CHIFFRES,
    }),
    sources: [ref("agriculture-gouv"), ref("inrae"), ref("agreste")],
  },
  {
    slug: "abeilles",
    name: "Apiculture",
    subtitle: "Apis mellifera — abeilles domestiques",
    category: "autres",
    status: "publie",
    summary: "Les apiculteurs élèvent des colonies d'abeilles pour le miel, le pollen, la gelée royale et la cire. Les abeilles, domestiques et sauvages, jouent aussi un rôle majeur dans la pollinisation des cultures.",
    sections: sections({
      presentation: "Une colonie compte une reine, des ouvrières et, en saison, des mâles (faux-bourdons). L'apiculture va de l'amateur (quelques ruches) au professionnel (plusieurs centaines).",
      races: "Abeille noire (Apis mellifera mellifera, locale), Buckfast, abeilles carnioliennes et italiennes.",
      alimentation: "Nectar et pollen des fleurs ; nourrissement au sirop en période de disette. Les ressources mellifères (prairies fleuries, haies, colza, tournesol, lavande, châtaignier, acacia…) déterminent les miels.",
      logement: "Ruches (Dadant, Langstroth, Warré) en ruchers ; transhumance pour suivre les floraisons.",
      reproduction: "Essaimage naturel, élevage de reines par les apiculteurs.",
      sante: "Varroa destructor (acarien parasite majeur), frelon asiatique (Vespa velutina, prédateur), loque américaine (maladie réglementée), nosémose, intoxications.",
      productions: "Miel, pollen, propolis, gelée royale, cire, essaims ; prestations de pollinisation (vergers, semences).",
      filiere: "Institut technique ITSAP-Institut de l'abeille ; la France importe une part importante du miel consommé (voir FranceAgriMer).",
      environnement: "Les causes de mortalité des colonies sont multifactorielles (parasites, pathogènes, ressources alimentaires, pesticides, climat) selon les évaluations scientifiques (EFSA, ANSES).",
      reglementation: "Déclaration annuelle obligatoire des ruches, étiquetage de l'origine des miels (règles renforcées par la directive « petit-déjeuner » révisée en 2024 : vérifier les dates d'application), réglementation des traitements contre varroa.",
      chiffres: CHIFFRES,
    }),
    related: [{ href: "/encyclopedie/cultures/colza", label: "Colza (mellifère)" }, { href: "/environnement#biodiversite", label: "Pollinisateurs" }],
    sources: [ref("agriculture-gouv", "déclaration des ruches"), ref("anses"), ref("efsa", "évaluations abeilles"), ref("inrae")],
  },
  {
    slug: "aquaculture",
    name: "Aquaculture",
    subtitle: "Pisciculture, conchyliculture",
    category: "autres",
    status: "publie",
    summary: "L'aquaculture est l'élevage d'animaux aquatiques : truites et carpes en eau douce, bars et daurades en mer, huîtres et moules sur le littoral (conchyliculture).",
    sections: sections({
      presentation: "Activité au croisement de l'agriculture et de la pêche. En France, la conchyliculture (ostréiculture, mytiliculture) est la principale production en volume ; la pisciculture continentale produit surtout de la truite.",
      races: "Truite arc-en-ciel, carpe, esturgeon (caviar), bar, daurade, turbot ; huître creuse, moule.",
      alimentation: "Poissons : aliments composés (farines et huiles de poisson, protéines végétales) ; coquillages : filtration du plancton (aucun apport d'aliment).",
      logement: "Bassins, étangs, cages en mer, parcs à huîtres, bouchots.",
      sante: "Maladies virales et bactériennes, épisodes de mortalité des huîtres, qualité sanitaire des eaux conchylicoles (classement des zones).",
      productions: "Poissons, caviar, huîtres, moules.",
      filiere: "Le monde produit désormais autant d'animaux aquatiques par l'aquaculture que par la pêche selon la FAO (voir le rapport SOFIA le plus récent pour les chiffres).",
      environnement: "Qualité de l'eau, rejets, origine des aliments (farines de poisson) ; les coquillages ne nécessitent pas d'aliment.",
      reglementation: "Autorisations d'exploitation, classement sanitaire des zones conchylicoles, règlement bio spécifique.",
      chiffres: CHIFFRES,
    }),
    sources: [ref("fao", "rapport sur la situation mondiale des pêches et de l'aquaculture (SOFIA)"), ref("agriculture-gouv"), ref("inrae")],
  },
  {
    slug: "lapins",
    name: "Cuniculture",
    subtitle: "Oryctolagus cuniculus — lapins",
    category: "monogastriques",
    status: "publie",
    summary: "La cuniculture est l'élevage du lapin pour sa viande. C'est une petite filière en France, concentrée dans l'Ouest.",
    sections: sections({
      presentation: "Élevage majoritairement en bâtiment ; développement d'élevages alternatifs (parcs, plein air, bio).",
      alimentation: "Granulés riches en fibres ; foin.",
      logement: "Cages (en débat), parcs collectifs, enclos.",
      reproduction: "Gestation d'environ un mois ; insémination artificielle en bandes.",
      sante: "Maladies digestives, myxomatose, maladie hémorragique virale (vaccination).",
      bienEtre: "La question des cages est au cœur du débat européen (initiative citoyenne « End the Cage Age » de 2020, réponse de la Commission en 2021). Il n'existe pas à ce jour de directive spécifique au lapin : vérifier les évolutions sur EUR-Lex.",
      productions: "Viande de lapin.",
      filiere: "Interprofession Clipp ; consommation en baisse selon FranceAgriMer.",
      chiffres: CHIFFRES,
    }),
    sources: [ref("itavi"), ref("inrae"), ref("ec-food", "bien-être animal")],
  },
];

export function getElevage(slug: string) {
  return ELEVAGE.find((f) => f.slug === slug);
}

export const ELEVAGE_CATEGORY_LABELS: Record<string, string> = {
  ruminants: "Ruminants",
  monogastriques: "Monogastriques",
  autres: "Autres élevages",
};
