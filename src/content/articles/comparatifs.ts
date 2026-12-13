import { ref } from "@/content/encyclopedie/schema";
import type { SourceRef } from "@/lib/types";
import type { Article } from "./types";

/** Études citées : références bibliographiques réelles, avec DOI. Les chiffres cités sont ceux des résumés des études. */
const study = (title: string, publisher: string, date: string, doi?: string, note?: string): SourceRef => ({
  title,
  publisher,
  date,
  url: doi ? `https://doi.org/${doi}` : "https://scholar.archive.org/",
  note,
});

export const STUDIES = {
  klumper2014: study("Klümper W., Qaim M. — A Meta-Analysis of the Impacts of Genetically Modified Crops", "PLoS ONE 9(11): e111629", "2014", "10.1371/journal.pone.0111629"),
  nasem2016: study("National Academies of Sciences, Engineering, and Medicine — Genetically Engineered Crops: Experiences and Prospects", "The National Academies Press", "2016", "10.17226/23395"),
  seufert2012: study("Seufert V., Ramankutty N., Foley J. A. — Comparing the yields of organic and conventional agriculture", "Nature 485, 229–232", "2012", "10.1038/nature11069"),
  ponisio2015: study("Ponisio L. C. et al. — Diversification practices reduce organic to conventional yield gap", "Proceedings of the Royal Society B 282: 20141396", "2015", "10.1098/rspb.2014.1396"),
  tuck2014: study("Tuck S. L. et al. — Land-use intensity and the effects of organic farming on biodiversity: a hierarchical meta-analysis", "Journal of Applied Ecology 51, 746–755", "2014", "10.1111/1365-2664.12219"),
  reganold2016: study("Reganold J. P., Wachter J. M. — Organic agriculture in the twenty-first century", "Nature Plants 2, 15221", "2016", "10.1038/nplants.2015.221"),
  clark2017: study("Clark M., Tilman D. — Comparative analysis of environmental impacts of agricultural production systems, agricultural input efficiency, and food choice", "Environmental Research Letters 12, 064016", "2017", "10.1088/1748-9326/aa6cd5"),
};

export const OGM_ARTICLE: Article = {
  id: "ogm",
  sectionId: "comparateurs",
  title: "OGM et nouvelles techniques génomiques",
  url: "/comparateurs/ogm",
  intro: "Ce que dit le droit, ce que disent les synthèses scientifiques, et sur quoi portent les débats — sans confondre les trois.",
  blocks: [
    {
      id: "definitions",
      heading: "De quoi parle-t-on ?",
      body: "Un **organisme génétiquement modifié** (OGM) est, au sens du droit européen, un organisme dont le matériel génétique a été modifié d'une manière qui ne s'effectue pas naturellement par multiplication ou recombinaison naturelle (directive 2001/18/CE). Les principales plantes génétiquement modifiées cultivées dans le monde sont le soja, le maïs, le coton et le colza, surtout pour deux caractères : **tolérance à un herbicide** et **résistance à des insectes** (protéines dites « Bt »).\n\nLes **nouvelles techniques génomiques** (NGT), comme l'édition du génome par CRISPR-Cas9, permettent des modifications ciblées. Depuis un arrêt de la Cour de justice de l'Union européenne de 2018 (affaire C-528/16), les organismes obtenus par mutagenèse dirigée relèvent de la réglementation OGM.",
    },
    {
      id: "droit-ue",
      heading: "Le cadre juridique européen",
      nature: "juridique",
      body: "- **Directive 2001/18/CE** : dissémination volontaire d'OGM dans l'environnement (évaluation des risques au cas par cas).\n- **Règlement (CE) n° 1829/2003** : autorisation des denrées alimentaires et aliments pour animaux génétiquement modifiés, après évaluation de l'EFSA.\n- **Règlement (CE) n° 1830/2003** : traçabilité et étiquetage ; un étiquetage est obligatoire au-delà de 0,9 % de présence fortuite ou techniquement inévitable d'OGM autorisés par ingrédient.\n- **Directive (UE) 2015/412** : permet aux États membres de restreindre ou d'interdire la culture d'OGM sur leur territoire.\n\nUn seul OGM est autorisé à la culture dans l'UE (maïs MON810, résistant à la pyrale), cultivé principalement en Espagne. De nombreux OGM sont en revanche autorisés à l'**importation** pour l'alimentation humaine et animale (registre européen des OGM autorisés).",
    },
    {
      id: "droit-fr",
      heading: "En France",
      nature: "juridique",
      body: "La culture de maïs génétiquement modifié est interdite en France (loi n° 2014-567 du 2 juin 2014). Les produits « sans OGM » font l'objet d'un étiquetage encadré par décret (2012). Les importations d'aliments pour animaux contenant des OGM autorisés dans l'UE sont légales et étiquetées.",
    },
    {
      id: "ngt",
      heading: "La proposition de règlement sur les NGT",
      nature: "proposition",
      body: "En juillet 2023, la Commission européenne a proposé un règlement sur les végétaux obtenus par certaines nouvelles techniques génomiques (COM(2023) 411). Il distingue deux catégories : les plantes « NGT de catégorie 1 », jugées comparables à des plantes conventionnelles, et celles de catégorie 2, qui resteraient soumises à des règles proches de celles des OGM. **Ce texte suit la procédure législative européenne** (Parlement, Conseil, trilogues) : vérifier son état exact et son éventuelle publication sur EUR-Lex et sur le site du Parlement européen avant toute affirmation sur son application. Points débattus : brevets, étiquetage, exclusion de l'agriculture biologique, traçabilité.",
    },
    {
      id: "science",
      heading: "Ce que disent les grandes synthèses scientifiques",
      nature: "fait",
      body: "- **Académies nationales des sciences des États-Unis (NASEM, 2016)** : après examen de près de 900 publications, le comité n'a pas trouvé de preuve étayée que les cultures génétiquement modifiées commercialisées présentent davantage de risques pour la santé humaine que leurs équivalents conventionnels. Il souligne aussi l'apparition d'adventices résistantes aux herbicides et d'insectes résistants aux protéines Bt là où les pratiques de gestion des résistances n'ont pas été suivies, et des effets sur les rendements variables selon les contextes.\n- **Klümper et Qaim (2014)**, méta-analyse de 147 études : en moyenne, l'adoption de cultures GM a réduit l'usage de pesticides chimiques de 37 %, augmenté les rendements de 22 % et les profits des agriculteurs de 68 %, avec des gains plus élevés pour les cultures résistantes aux insectes et dans les pays en développement. Les auteurs notent l'hétérogénéité des études.\n- **EFSA** : chaque OGM autorisé dans l'UE a fait l'objet d'un avis scientifique publié.\n\nCes synthèses portent sur les cultures **déjà commercialisées** : elles ne préjugent pas des produits futurs, que la réglementation évalue au cas par cas.",
    },
    {
      id: "debats",
      heading: "Les points de débat",
      nature: "debat",
      body: "- **Socio-économie** : brevets, concentration du secteur semencier, dépendance des agriculteurs.\n- **Agronomie** : gestion des résistances (adventices, insectes), simplification des rotations associée aux variétés tolérantes aux herbicides.\n- **Coexistence** avec l'agriculture biologique et conventionnelle non OGM, contaminations, coûts de ségrégation.\n- **Liberté de choix** des consommateurs et étiquetage, notamment pour les NGT.\n- **Usage d'herbicides** associé aux variétés tolérantes (glyphosate).\n\nLes positions des organisations agricoles, environnementales et scientifiques sur ces points sont à consulter dans leurs propres publications ; l'assistant de la rubrique peut les rechercher et les citer.",
    },
  ],
  sources: [ref("eurlex", "directive 2001/18/CE, règlements 1829/2003 et 1830/2003, directive 2015/412"), ref("efsa", "avis OGM"), ref("legifrance", "loi n° 2014-567"), ref("ec-food", "registre des OGM autorisés"), STUDIES.nasem2016, STUDIES.klumper2014],
};

export const BIO_CONV_ARTICLE: Article = {
  id: "bio-conventionnel",
  sectionId: "comparateurs",
  title: "Agriculture biologique et conventionnelle : ce que disent les études",
  url: "/comparateurs/bio-conventionnel",
  intro: "Rendements, biodiversité, environnement, rentabilité : un résumé de méta-analyses publiées, avec leurs limites.",
  blocks: [
    {
      id: "rendements",
      heading: "Rendements",
      nature: "fait",
      body: "- **Seufert, Ramankutty et Foley (2012)**, méta-analyse publiée dans *Nature* : les rendements en agriculture biologique sont en moyenne **inférieurs d'environ 25 %**, avec un écart qui varie de 5 % (légumineuses et cultures pérennes pluviales, sur sols plutôt neutres) à 34 % selon les cultures et les conditions.\n- **Ponisio et al. (2015)** : écart moyen estimé à **19,2 %** (± 3,7 %) ; il se réduit à environ 9 % et 8 % lorsque les systèmes biologiques pratiquent respectivement les associations de cultures et les rotations.\n\nCes moyennes masquent une forte variabilité selon les cultures, les sols, le climat et le savoir-faire.",
    },
    {
      id: "biodiversite",
      heading: "Biodiversité",
      nature: "fait",
      body: "**Tuck et al. (2014)**, méta-analyse hiérarchique : l'agriculture biologique augmente en moyenne la **richesse en espèces d'environ 30 %** par rapport à l'agriculture conventionnelle, avec un effet plus marqué dans les paysages intensivement cultivés. L'effet varie selon les groupes d'organismes (plantes, insectes, oiseaux…).",
    },
    {
      id: "environnement",
      heading: "Impacts environnementaux par surface et par produit",
      nature: "debat",
      body: "Le résultat dépend de l'unité de comparaison : **par hectare**, les systèmes biologiques présentent souvent des impacts plus faibles ; **par tonne produite**, l'écart se réduit ou s'inverse pour certains indicateurs du fait des rendements plus bas. **Clark et Tilman (2017)** concluent ainsi que les systèmes biologiques demandent plus de surface et tendent à avoir un potentiel d'eutrophisation plus élevé par unité de produit, mais consomment moins d'énergie, avec des émissions de gaz à effet de serre comparables, selon les données disponibles.",
    },
    {
      id: "synthese",
      heading: "Synthèses générales",
      nature: "fait",
      body: "**Reganold et Wachter (2016)** concluent que les systèmes biologiques produisent des rendements plus faibles, mais qu'ils sont en moyenne plus rentables (grâce aux prix plus élevés) et plus favorables à l'environnement sur de nombreux indicateurs, et que l'agriculture biologique seule ne suffira pas à nourrir le monde : un ensemble de systèmes innovants est nécessaire.\n\nLa rentabilité dépend des primes de prix et des aides, qui varient selon les marchés : **elle n'est jamais garantie** (voir [AgriBio](/bio)).",
    },
    {
      id: "limites",
      heading: "Limites de ces comparaisons",
      body: "- Les méta-analyses agrègent des études hétérogènes (pays, durées, cultures).\n- « Conventionnel » recouvre des pratiques très variées.\n- Les résultats d'une étude datée ne s'appliquent pas automatiquement à un contexte local actuel.\n- Pour les données françaises de surfaces et de marché en bio, voir l'Agence Bio.",
    },
  ],
  sources: [STUDIES.seufert2012, STUDIES.ponisio2015, STUDIES.tuck2014, STUDIES.clark2017, STUDIES.reganold2016, ref("agencebio"), ref("itab"), ref("inrae")],
};

export const SYSTEMES_ARTICLE: Article = {
  id: "systemes",
  sectionId: "comparateurs",
  title: "Les grands systèmes de production",
  url: "/comparateurs#systemes",
  blocks: [
    {
      id: "systemes-liste",
      heading: "Les principaux modèles",
      body: "- **Conventionnel** : usage des intrants de synthèse autorisés, très diversifié dans ses pratiques.\n- **Agriculture raisonnée / certification environnementale (HVE)** : certification publique française à trois niveaux, dont le niveau 3 « Haute valeur environnementale ».\n- **Agriculture biologique** : cahier des charges européen (règlement (UE) 2018/848), certification obligatoire.\n- **Agriculture de conservation des sols** : réduction ou suppression du travail du sol, couverture permanente, diversification.\n- **Agroforesterie** : arbres associés aux cultures ou à l'élevage.\n- **Agroécologie** : approche mobilisant les processus écologiques ; terme utilisé à la fois comme science, ensemble de pratiques et mouvement social.\n- **Agriculture de précision** : modulation des interventions grâce aux données et capteurs.",
    },
  ],
  sources: [ref("agriculture-gouv", "certification environnementale"), ref("inrae"), ref("eurlex", "règlement (UE) 2018/848")],
};
