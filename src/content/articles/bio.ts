import { ref } from "@/content/encyclopedie/schema";
import type { Article } from "./types";
import { STUDIES } from "./comparatifs";

export const BIO_ARTICLE: Article = {
  id: "bio",
  sectionId: "bio",
  title: "AgriBio — Agriculture biologique",
  url: "/bio",
  blocks: [
    {
      id: "definition",
      heading: "Qu'est-ce que l'agriculture biologique ?",
      body: "L'agriculture biologique est un mode de production défini par la réglementation européenne. Elle repose notamment sur : l'interdiction des produits chimiques de synthèse (seuls des intrants listés sont autorisés), l'interdiction des OGM, le lien au sol, la rotation des cultures, le recyclage des matières organiques, un niveau élevé de bien-être animal avec accès au plein air, et une certification annuelle par un organisme indépendant.",
    },
    {
      id: "reglement",
      heading: "Le règlement européen",
      nature: "juridique",
      body: "Le **règlement (UE) 2018/848**, applicable depuis le 1er janvier 2022, et ses actes d'exécution et délégués fixent les règles de production, d'étiquetage et de contrôle. Ils s'appliquent dans tous les États membres. Les intrants autorisés (engrais, produits de protection des plantes) figurent dans des listes positives fixées par règlement d'exécution.\n\nLes règles diffèrent de la France à l'UE uniquement sur des points précisés par le guide de lecture national de l'INAO : vérifier ce guide pour toute question pratique.",
    },
    {
      id: "logos",
      heading: "Les logos",
      nature: "juridique",
      body: "- **Eurofeuille** (logo bio européen) : **obligatoire** sur les denrées alimentaires biologiques préemballées produites dans l'UE ; il est accompagné du code de l'organisme de contrôle et de l'indication de l'origine des matières premières agricoles (« Agriculture UE », « Agriculture non UE »…).\n- **Logo AB** : marque française, propriété du ministère de l'Agriculture, **facultative**, gérée par l'Agence Bio ; il garantit le respect des mêmes règles européennes.",
    },
    {
      id: "conversion",
      heading: "La période de conversion",
      nature: "juridique",
      body: "Avant de pouvoir vendre sous la mention « biologique », une exploitation suit une période de conversion pendant laquelle elle applique les règles bio sans pouvoir valoriser ses produits comme tels :\n\n- **Cultures annuelles et prairies** : 2 ans avant le semis (ou avant l'utilisation pour les prairies et fourrages).\n- **Cultures pérennes** (vigne, vergers) : 3 ans avant la récolte.\n- **Animaux** : durées propres à chaque espèce, fixées par le règlement (par exemple de l'ordre de quelques semaines pour les volailles à plusieurs mois pour les bovins) — se référer à l'annexe II du règlement (UE) 2018/848 et au guide de lecture de l'INAO.\n\nLes produits de la deuxième année de conversion peuvent, sous conditions, porter la mention « produit en conversion vers l'agriculture biologique » pour certains produits végétaux.",
    },
    {
      id: "certification",
      heading: "Certification et contrôle",
      nature: "juridique",
      body: "Tout opérateur (producteur, transformateur, distributeur) doit **notifier son activité à l'Agence Bio** et être contrôlé par un **organisme certificateur agréé par l'INAO** et accrédité. La liste officielle des organismes agréés est publiée par l'INAO : AgriTerre ne la recopie pas, pour éviter toute liste obsolète. Les contrôles ont lieu au moins une fois par an, avec des contrôles inopinés possibles.",
    },
    {
      id: "aides",
      heading: "Aides et accompagnement",
      nature: "juridique",
      body: "- **Aide à la conversion** (second pilier de la PAC, plan stratégique national 2023-2027).\n- **Éco-régime** de la PAC : la certification bio donne accès au niveau le plus élevé.\n- **Crédit d'impôt** en faveur de l'agriculture biologique : vérifier sa reconduction et son montant dans la loi de finances en vigueur.\n- Aides régionales et des agences de l'eau selon les territoires.\n- Accompagnement : chambres d'agriculture, groupements d'agriculteurs bio (réseau FNAB), CIVAM, ITAB.\n\nLes montants et conditions changent : se référer au ministère de l'Agriculture, à sa DDT(M) et à sa Région.",
    },
    {
      id: "economie",
      heading: "Économie et marché",
      nature: "debat",
      body: "La rentabilité d'une conversion dépend de la production, du débouché, des prix payés, des aides et de la période de conversion (coûts sans valorisation). Après une forte croissance, le marché bio français a connu un ralentissement à partir de 2021-2022 selon les données de l'Agence Bio, avec des différences marquées selon les filières. **AgriTerre ne promet aucune rentabilité** : une étude technico-économique personnalisée est indispensable avant de s'engager. Les études comparatives sur les rendements et l'environnement sont présentées dans [Bio et conventionnel](/comparateurs/bio-conventionnel).",
    },
  ],
  sources: [ref("eurlex", "règlement (UE) 2018/848"), ref("agencebio"), ref("inao", "guide de lecture et organismes certificateurs agréés"), ref("ec-bio"), ref("fnab"), ref("itab"), ref("agriculture-gouv"), STUDIES.reganold2016],
};

/** Parcours de conversion en 10 étapes (outil « Mon projet de conversion »). */
export const CONVERSION_STEPS: { id: string; title: string; detail: string }[] = [
  { id: "info", title: "S'informer", detail: "Règlement (UE) 2018/848, guide de lecture de l'INAO, rencontres avec des producteurs bio de la filière." },
  { id: "diag", title: "Réaliser un diagnostic de conversion", detail: "Auprès de la chambre d'agriculture ou d'un groupement bio : faisabilité technique (rotations, fertilisation, désherbage, alimentation des animaux)." },
  { id: "eco", title: "Étudier l'économie du projet", detail: "Débouchés, prix, investissements, trésorerie pendant la conversion. Aucun résultat n'est garanti." },
  { id: "debouches", title: "Sécuriser les débouchés", detail: "Contacter coopératives, transformateurs, circuits courts ; vérifier la demande dans sa filière." },
  { id: "aides", title: "Vérifier les aides mobilisables", detail: "Aide à la conversion (PAC), éco-régime, aides régionales et agences de l'eau, crédit d'impôt selon la loi de finances." },
  { id: "oc", title: "Choisir un organisme certificateur", detail: "Dans la liste officielle des organismes agréés publiée par l'INAO ; comparer les offres." },
  { id: "notif", title: "Notifier son activité à l'Agence Bio", detail: "Démarche obligatoire, en ligne sur le site de l'Agence Bio." },
  { id: "engagement", title: "Engager la conversion", detail: "Signature du contrat avec l'organisme certificateur ; début de la période de conversion." },
  { id: "pratiques", title: "Adapter ses pratiques", detail: "Itinéraires techniques, registres, traçabilité des intrants et des ventes ; formation." },
  { id: "controle", title: "Contrôles et certification", detail: "Contrôle au moins annuel ; obtention du certificat à l'issue de la conversion, puis commercialisation sous la mention biologique." },
];
