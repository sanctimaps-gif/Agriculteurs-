import { ref } from "@/content/encyclopedie/schema";
import type { Article } from "./types";

export const SOLS_ARTICLE: Article = {
  id: "sols",
  sectionId: "sols",
  title: "Sols et agronomie",
  url: "/sols",
  intro: "Le sol est un milieu vivant, lent à se former et rapide à se dégrader : le comprendre est la base de l'agronomie.",
  blocks: [
    { id: "composition", heading: "De quoi est fait un sol ?", body: "Un sol est composé de **minéraux** (sables, limons, argiles), de **matière organique** (résidus végétaux et animaux en décomposition, humus), d'**eau**, d'**air** et d'une immense **diversité d'organismes** (bactéries, champignons, vers de terre, arthropodes). La proportion de sables, limons et argiles définit sa **texture** ; l'organisation des particules en agrégats définit sa **structure**." },
    { id: "fertilite", heading: "La fertilité", body: "La fertilité d'un sol combine des dimensions **chimiques** (pH, éléments nutritifs, capacité d'échange), **physiques** (structure, porosité, réserve utile en eau) et **biologiques** (activité des organismes qui recyclent la matière organique et rendent les éléments disponibles). La **matière organique** joue un rôle central : elle nourrit la vie du sol, stabilise la structure, retient l'eau et les éléments nutritifs." },
    { id: "analyse", heading: "Analyser son sol", body: "Une analyse de terre en laboratoire renseigne sur la texture, le pH, la matière organique, le phosphore, le potassium, le magnésium et parfois les oligo-éléments. Elle est complétée par l'observation de terrain : **profil cultural** (fosse), **test bêche**, comptage des vers de terre. Les bases de données publiques sur les sols français sont gérées par le **GIS Sol** (INRAE)." },
    { id: "menaces", heading: "Les menaces", nature: "fait", body: "- **Érosion** par l'eau et le vent, accentuée par les sols nus.\n- **Tassement** par les engins lourds sur sol humide.\n- **Perte de matière organique**.\n- **Artificialisation** : le sol bâti ou revêtu est durablement perdu pour l'agriculture.\n- **Contaminations** (métaux, polluants organiques ; aux Antilles, le chlordécone).\n- **Salinisation** dans certaines zones irriguées du monde." },
    { id: "pratiques", heading: "Pratiques de conservation", body: "Couverture permanente du sol (cultures intermédiaires, couverts), réduction du travail du sol, rotations diversifiées incluant des légumineuses et des prairies, apports de matières organiques (fumiers, composts), haies et bandes enherbées contre l'érosion, circulation limitée sur sol humide. L'**initiative « 4 pour 1000 »**, lancée par la France en 2015, promeut le stockage de carbone dans les sols agricoles." },
    { id: "europe", heading: "Cadre européen", nature: "juridique", body: "L'Union européenne a adopté une directive relative à la surveillance et à la résilience des sols (directive sur la surveillance des sols). Vérifier sur EUR-Lex sa référence, sa date de publication et son calendrier de transposition avant toute affirmation sur les obligations qu'elle crée." },
  ],
  sources: [ref("gissol"), ref("inrae"), ref("esdac", "données européennes sur les sols"), ref("fao", "Partenariat mondial sur les sols"), ref("eurlex"), ref("arvalis")],
};

export const EAU_ARTICLE: Article = {
  id: "eau",
  sectionId: "eau",
  title: "Eau et ressources",
  url: "/eau",
  intro: "L'eau est indispensable aux cultures et aux élevages ; son partage et sa qualité sont au cœur des débats agricoles.",
  blocks: [
    { id: "usages", heading: "Les usages agricoles de l'eau", body: "L'agriculture utilise l'eau pour l'**irrigation** des cultures, l'**abreuvement** des animaux, le nettoyage des installations et certaines transformations. En France, la majorité des surfaces agricoles n'est pas irriguée ; l'irrigation concerne surtout le maïs, les légumes, les fruits, les semences et, de plus en plus, la vigne. Les volumes prélevés par usage sont publiés par la **Banque nationale des prélèvements quantitatifs en eau (BNPE)**." },
    { id: "prelevement-consommation", heading: "Prélèvement ou consommation ?", nature: "fait", body: "Il faut distinguer l'eau **prélevée** (retirée du milieu) de l'eau **consommée** (qui ne retourne pas directement au milieu, notamment par évapotranspiration). L'irrigation prélève moins d'eau que d'autres usages comme le refroidissement des centrales électriques, mais elle en **consomme** une large part, concentrée en été, quand la ressource est la plus faible. Les ordres de grandeur officiels sont publiés par le ministère de la Transition écologique et Eaufrance." },
    { id: "gestion", heading: "Gestion et réglementation", nature: "juridique", body: "- La **directive-cadre sur l'eau** (2000/60/CE) fixe l'objectif de bon état des masses d'eau.\n- Les **SDAGE** (par grand bassin) et les **SAGE** (par sous-bassin) organisent la gestion.\n- Les prélèvements sont soumis à **déclaration ou autorisation** ; en zones de répartition des eaux, des **organismes uniques de gestion collective** répartissent les volumes entre irrigants.\n- En cas de sécheresse, les préfets prennent des **arrêtés de restriction** (consultables sur le site VigiEau).\n- La **directive Nitrates** (91/676/CEE) encadre les apports azotés en zones vulnérables." },
    { id: "qualite", heading: "Qualité de l'eau", nature: "fait", body: "Les activités agricoles peuvent contribuer à la présence de **nitrates** et de **résidus de produits phytosanitaires** (et de leurs métabolites) dans les eaux superficielles et souterraines. Les données de surveillance sont publiques (Naïades pour les eaux de surface, ADES pour les eaux souterraines, via Eaufrance). Les leviers incluent la couverture des sols en hiver, les bandes enherbées, la réduction et le raisonnement des intrants, et la protection des captages." },
    { id: "stockage", heading: "Le débat sur le stockage de l'eau", nature: "debat", body: "Les **retenues de substitution** (stockages remplis en hiver pour réduire les prélèvements estivaux) font l'objet d'un débat public vif : leurs partisans y voient une sécurisation de la production face aux sécheresses, leurs opposants contestent leur impact sur les nappes, leur coût et le modèle agricole qu'elles soutiennent. Les évaluations scientifiques (notamment de l'INRAE et du BRGM) dépendent fortement du contexte local. AgriTerre présente les arguments des différents acteurs à partir de leurs publications." },
  ],
  sources: [ref("eaufrance"), ref("bnpe"), ref("brgm"), ref("inrae"), ref("eurlex", "directive-cadre sur l'eau 2000/60/CE, directive Nitrates 91/676/CEE"), ref("ofb")],
};

export const ENVIRONNEMENT_ARTICLE: Article = {
  id: "environnement",
  sectionId: "environnement",
  title: "Agroécologie et environnement",
  url: "/environnement",
  intro: "Climat, biodiversité, pollinisateurs, paysages : les relations entre agriculture et environnement, dans les deux sens.",
  blocks: [
    { id: "climat", heading: "Agriculture et climat", nature: "fait", body: "L'agriculture **émet** des gaz à effet de serre : méthane (fermentation entérique des ruminants, effluents, rizières), protoxyde d'azote (fertilisation azotée, effluents) et CO₂ (énergie, changement d'usage des sols). Elle peut aussi **stocker** du carbone dans les sols, les prairies et les haies. Les inventaires nationaux (CITEPA pour la France) et le GIEC documentent ces flux. Dans le même temps, l'agriculture **subit** le changement climatique : sécheresses, vagues de chaleur, gels tardifs, déplacement des aires de culture." },
    { id: "biodiversite", heading: "Biodiversité", body: "Les espaces agricoles abritent une biodiversité importante (prairies, haies, mares, bandes fleuries) et en dépendent (pollinisation, régulation naturelle des ravageurs, fertilité des sols). Les suivis scientifiques documentent un déclin de nombreuses espèces des milieux agricoles, en particulier des oiseaux et des insectes, avec des causes multiples (intensification, pesticides, perte d'habitats, changement climatique). Le suivi des oiseaux communs (programme STOC, Muséum national d'histoire naturelle et OFB) est une référence en France." },
    { id: "pollinisateurs", heading: "Pollinisateurs", body: "Une grande partie des cultures alimentaires bénéficie, à des degrés divers, de la pollinisation par les insectes (abeilles domestiques et sauvages, bourdons, syrphes…). L'évaluation de l'IPBES sur les pollinisateurs (2016) est la synthèse internationale de référence. Voir aussi la fiche [Apiculture](/encyclopedie/elevage/abeilles)." },
    { id: "agroecologie", heading: "L'agroécologie", body: "L'agroécologie mobilise les processus écologiques pour produire : diversification des cultures, rotations longues, associations, couverts, haies et agroforesterie, lutte biologique, intégration cultures-élevage. En France, la loi d'avenir de 2014 en a fait un objectif des politiques agricoles. Le terme désigne à la fois une discipline scientifique, des pratiques et un mouvement social." },
    { id: "pesticides", heading: "Produits phytosanitaires", nature: "debat", body: "Les produits phytopharmaceutiques sont évalués au niveau européen (substances actives, EFSA) et autorisés au niveau national (produits, ANSES). Les plans **Écophyto** successifs visent à réduire leur usage et leurs risques ; le suivi s'appuie sur des indicateurs officiels (NODU, et l'indicateur de risque harmonisé européen). L'expertise collective INSERM (2021) sur les effets des pesticides sur la santé et l'expertise INRAE-Ifremer (2022) sur leurs impacts sur la biodiversité sont des synthèses de référence. Les positions des acteurs sur les objectifs de réduction divergent." },
    { id: "haies", heading: "Haies et paysages", body: "Les haies limitent l'érosion, abritent la faune auxiliaire, stockent du carbone et protègent les animaux et les cultures du vent. Leur linéaire a fortement diminué depuis le milieu du XXe siècle ; des programmes publics soutiennent leur plantation et leur gestion durable (Pacte en faveur de la haie, 2023)." },
  ],
  sources: [ref("ipcc"), ref("inrae"), ref("ofb"), ref("efsa"), ref("anses"), ref("ademe"), ref("agriculture-gouv", "Écophyto, Pacte en faveur de la haie")],
};

export const SCIENCES_ARTICLE: Article = {
  id: "sciences",
  sectionId: "sciences",
  title: "Sciences et recherche",
  url: "/sciences",
  intro: "Comment la recherche agronomique produit ses connaissances, et comment lire une étude.",
  blocks: [
    { id: "acteurs", heading: "Les acteurs de la recherche", body: "- **Recherche publique** : INRAE, CIRAD (agriculture des pays du Sud), CNRS, IRD, universités et écoles d'ingénieurs agronomes.\n- **Instituts techniques agricoles** : Arvalis (grandes cultures), Terres Inovia (oléo-protéagineux), Idele (élevage herbivore), IFIP (porc), ITAVI (volailles), CTIFL (fruits et légumes), IFV (vigne et vin), ITAB (agriculture biologique), Astredhor (horticulture).\n- **Évaluation des risques** : ANSES, EFSA.\n- **International** : centres du CGIAR, FAO." },
    { id: "methode", heading: "Comment lire une étude", body: "- **Type d'étude** : expérimentation au champ, essai en station, enquête, modélisation, méta-analyse (synthèse statistique de nombreuses études).\n- **Contexte** : pays, climat, sol, durée — un résultat local ne se généralise pas automatiquement.\n- **Revue par les pairs** : une publication dans une revue scientifique a été relue par des experts, ce qui ne garantit pas qu'elle soit exempte d'erreurs.\n- **Une étude isolée** pèse moins qu'un consensus issu de synthèses.\n- **Conflits d'intérêts et financements** : vérifier les déclarations des auteurs.\n- **Corrélation n'est pas causalité**." },
    { id: "niveaux", heading: "Fait, hypothèse, opinion", body: "AgriTerre distingue systématiquement une **connaissance établie** (consensus de synthèses), un **résultat** d'étude (à replacer dans son contexte), une **hypothèse** (en cours de test) et une **opinion** ou position (portée par un acteur). Les assistants IA suivent la même règle." },
    { id: "acces", heading: "Accéder aux publications", body: "Beaucoup d'articles sont en libre accès via les archives ouvertes (HAL en France), les revues en accès ouvert et les rapports des organismes publics. AgriTerre ne contourne aucun accès payant : il renvoie vers les résumés et les versions librement accessibles." },
  ],
  sources: [ref("inrae"), ref("cirad"), ref("cnrs"), ref("ird"), ref("cgiar"), ref("arvalis"), ref("itab")],
};

export const ALIMENTATION_ARTICLE: Article = {
  id: "alimentation",
  sectionId: "alimentation",
  title: "Alimentation et filières",
  url: "/alimentation",
  intro: "Du champ à l'assiette : filières, qualité, sécurité sanitaire, prix et souveraineté alimentaire.",
  blocks: [
    { id: "filieres", heading: "Qu'est-ce qu'une filière ?", body: "Une filière rassemble tous les acteurs d'un produit : agriculteurs, coopératives et négociants, industries de transformation, distribution, restauration, consommateurs. Les **interprofessions** (par exemple pour le lait, la viande, les céréales, les fruits et légumes, les vins) réunissent les représentants de l'amont et de l'aval. FranceAgriMer publie les données économiques par filière." },
    { id: "cereales", heading: "Céréales", body: "La filière céréalière française est fortement exportatrice. Collecte par les coopératives et négociants, transformation en meunerie, amidonnerie, malterie, alimentation animale. Voir [Blé tendre](/encyclopedie/cultures/ble-tendre)." },
    { id: "lait-viande", heading: "Lait et viandes", body: "Collecte laitière, fromageries (nombreux fromages sous AOP), abattoirs et découpe, charcuterie. Ces filières sont exposées à la volatilité des prix et aux enjeux de contractualisation encadrés par les lois EGalim." },
    { id: "fruits", heading: "Fruits, légumes et vins", body: "Productions à forte valeur ajoutée et à forte intensité de main-d'œuvre, soumises à la concurrence internationale. La filière vins et spiritueux est l'un des premiers postes excédentaires de la balance commerciale française." },
    { id: "sucre", heading: "Sucre", body: "Betterave sucrière transformée en sucre, alcool et coproduits. Voir [Betterave](/encyclopedie/cultures/betterave)." },
    { id: "qualite", heading: "Signes de qualité et étiquetage", nature: "juridique", body: "Signes officiels gérés par l'INAO : **AOP** et **IGP** (règles européennes), **Label Rouge**, **STG**, **agriculture biologique**. Mentions valorisantes : « fermier », « produit de montagne »… L'étiquetage de l'origine est obligatoire pour certains produits (viandes, fruits et légumes frais, miel, entre autres)." },
    { id: "securite", heading: "Sécurité sanitaire", nature: "juridique", body: "Le **règlement (CE) n° 178/2002** fixe les principes de la législation alimentaire européenne (traçabilité, responsabilité des exploitants, principe de précaution) et a créé l'EFSA. Le « paquet hygiène » encadre la production et la transformation. En France, les contrôles relèvent notamment des services vétérinaires et de la DGAL ; une police unique de la sécurité sanitaire des aliments est confiée au ministère de l'Agriculture depuis 2024." },
    { id: "prix", heading: "Prix et partage de la valeur", nature: "debat", body: "L'**Observatoire de la formation des prix et des marges des produits alimentaires** (OFPM) publie chaque année la décomposition du prix des produits entre agriculture, industrie et distribution. Le partage de la valeur est au cœur des lois EGalim et des négociations commerciales annuelles." },
    { id: "souverainete", heading: "Souveraineté alimentaire", nature: "debat", body: "La notion recouvre la capacité d'un pays à assurer son alimentation, la maîtrise de ses dépendances (engrais, énergie, protéines végétales, main-d'œuvre) et, pour certains acteurs, le droit des peuples à définir leurs politiques agricoles. Sa définition varie selon les organisations ; AgriTerre cite chaque définition avec sa source." },
  ],
  sources: [ref("franceagrimer"), ref("inao"), ref("eurlex", "règlement (CE) 178/2002"), ref("efsa"), ref("anses"), ref("agriculture-gouv")],
};

export const REGLEMENTATION_ARTICLE: Article = {
  id: "reglementation",
  sectionId: "reglementation",
  title: "Réglementation et aides",
  url: "/reglementation",
  intro: "Les principaux textes qui encadrent l'activité agricole, avec leur statut juridique et leur niveau (européen ou national).",
  blocks: [
    { id: "lire", heading: "Lire un texte juridique", body: "- **Règlement européen** : applicable directement dans tous les États membres.\n- **Directive européenne** : fixe des objectifs que chaque État transpose dans son droit.\n- **Loi** (votée par le Parlement), **ordonnance**, **décret**, **arrêté** (ministériel ou préfectoral).\n- **Annonce, plan, stratégie, communication** : n'ont pas de force obligatoire par eux-mêmes.\n- **Obligation** ≠ **recommandation** : un guide de bonnes pratiques n'est pas une règle.\n\nSeules les versions publiées sur **Légifrance** et **EUR-Lex** font foi." },
    { id: "pac", heading: "Aides de la PAC", nature: "juridique", body: "Règlement (UE) 2021/2115 (plans stratégiques), règlement (UE) 2021/2116 (financement, gestion et suivi), mis en œuvre en France par le plan stratégique national 2023-2027. Les demandes d'aides se font chaque année via la plateforme **Telepac**. Conditions, montants et calendrier : ministère de l'Agriculture et DDT(M). Voir [Europe](/europe)." },
    { id: "phyto", heading: "Produits phytopharmaceutiques", nature: "juridique", body: "- **Règlement (CE) n° 1107/2009** : approbation des substances actives (UE) et autorisation des produits (États membres).\n- **Directive 2009/128/CE** : utilisation durable des pesticides (formation, contrôle du matériel, protection de l'eau).\n- En France : **Certiphyto** obligatoire, contrôle des pulvérisateurs, distances de sécurité au voisinage des habitations, interdictions spécifiques (néonicotinoïdes), registre des traitements. Usages autorisés : base **E-Phy** de l'ANSES." },
    { id: "environnement", heading: "Environnement", nature: "juridique", body: "Directive Nitrates (91/676/CEE) et programmes d'actions, directive-cadre sur l'eau (2000/60/CE), directives Habitats et Oiseaux (réseau Natura 2000), installations classées pour la protection de l'environnement (ICPE) pour certains élevages, règlement sur la restauration de la nature (2024/1991)." },
    { id: "animaux", heading: "Animaux", nature: "juridique", body: "Directive 98/58/CE (protection des animaux dans les élevages) et directives par espèce, règlement (CE) n° 1/2005 (transport), règlement (CE) n° 1099/2009 (abattage), règlement (UE) 2016/429 « législation sur la santé animale », identification et traçabilité obligatoires." },
    { id: "social", heading: "Social et foncier", nature: "juridique", body: "Statut du fermage (Code rural), contrôle des structures (autorisation d'exploiter), rôle des SAFER, protection sociale par la MSA, droit du travail agricole (y compris saisonniers), conditionnalité sociale de la PAC." },
    { id: "calendrier", heading: "Échéances", body: "Les dates limites (déclaration PAC, déclarations de ruches, cahiers d'épandage…) changent chaque année : AgriTerre ne publie pas de calendrier non vérifié. Consultez Telepac, votre DDT(M) et votre chambre d'agriculture, ou posez la question à l'assistant de la rubrique, qui recherchera la source officielle." },
  ],
  sources: [ref("legifrance"), ref("eurlex"), ref("agriculture-gouv", "PSN, Telepac"), ref("anses", "E-Phy"), ref("bo-agri"), ref("chambres-agriculture")],
};
