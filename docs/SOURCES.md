# Sources

Le registre complet (121 sources) est dans `src/content/sources.ts` et consultable, avec filtres, sur la page `/bibliotheque/sources`.

## Règles

- Aucune source n'est inventée : chaque entrée correspond à un site officiel existant.
- **Statut honnête** : une source reste « à vérifier » (`lastCheckedAt: null`) tant que sa disponibilité n'a pas été contrôlée. Seule Open-Meteo est marquée « vérifiée » (API appelée le 2026-12-13).
- **API** : « oui » uniquement pour les API effectivement appelées (Banque mondiale, Open-Meteo).
- **Licence** : « à vérifier » par défaut ; vérifier les conditions de réutilisation avant toute reprise de contenu.
- **Niveaux** : 1 institutions et données officielles · 2 recherche et instituts · 3 organisations professionnelles · 4 ONG et associations · 5 médias.
- Les syndicats et ONG sont référencés pour leurs **propres** publications ; AgriTerre ne leur attribue aucune position sans déclaration publique sourcée.
- Pas de contournement de paywall ; les actualités ne reprennent que titre, date, extrait court et lien.

## Vérification

```bash
npm run sources:check   # HEAD puis GET, délai 15 s, 8 requêtes en parallèle
```

Le rapport `reports/sources-check.json` (non versionné) liste le code HTTP et l'URL finale. Mettre à jour `status` et `lastCheckedAt` dans le registre **après relecture humaine** (une page qui répond 200 peut avoir changé de contenu).

## Données en direct

| Connecteur | Utilisation | Conditions |
|---|---|---|
| Banque mondiale API v2 | Chiffres, profils pays, comparateur | Licence CC BY 4.0 ; année de chaque valeur affichée |
| Open-Meteo (prévisions, géocodage) | Météo agricole | Gratuit en usage non commercial, attribution ; clé requise pour un usage commercial |
| OpenStreetMap (tuiles) | Carte | Attribution © contributeurs OpenStreetMap ; usage raisonnable |
| IGN Admin Express via france-geojson | Contours des régions | Licence Ouverte Etalab 2.0 |

## Études scientifiques citées

Références avec DOI dans `src/content/articles/comparatifs.ts` (Klümper & Qaim 2014, NASEM 2016, Seufert et al. 2012, Ponisio et al. 2015, Tuck et al. 2014, Reganold & Wachter 2016, Clark & Tilman 2017).

## Registre par catégorie

### institution_fr

| Source | Niveau | URL |
|---|---|---|
| Ministère de l'Agriculture | 1 | https://agriculture.gouv.fr/ |
| Agreste — statistique agricole | 1 | https://agreste.agriculture.gouv.fr/ |
| FranceAgriMer | 1 | https://www.franceagrimer.fr/ |
| Chambres d'agriculture | 1 | https://chambres-agriculture.fr/ |
| INAO | 1 | https://www.inao.gouv.fr/ |
| ASP — Agence de services et de paiement | 1 | https://www.asp.gouv.fr/ |
| DRAAF | 1 | https://draaf.agriculture.gouv.fr/ |
| Légifrance | 1 | https://www.legifrance.gouv.fr/ |
| Bulletin officiel du ministère de l'Agriculture | 1 | https://info.agriculture.gouv.fr/ |
| data.gouv.fr | 1 | https://www.data.gouv.fr/ |
| INSEE | 1 | https://www.insee.fr/ |
| CESE | 1 | https://www.lecese.fr/ |
| Assemblée nationale | 1 | https://www.assemblee-nationale.fr/ |
| Sénat | 1 | https://www.senat.fr/ |
| MSA | 1 | https://www.msa.fr/ |
| SAFER | 1 | https://www.safer.fr/ |
| Office français de la biodiversité | 1 | https://www.ofb.gouv.fr/ |
| ADEME | 1 | https://www.ademe.fr/ |
| IGN | 1 | https://www.ign.fr/ |
| ANSES | 1 | https://www.anses.fr/ |

### recherche

| Source | Niveau | URL |
|---|---|---|
| INRAE | 2 | https://www.inrae.fr/ |
| CIRAD | 2 | https://www.cirad.fr/ |
| CNRS | 2 | https://www.cnrs.fr/ |
| IRD | 2 | https://www.ird.fr/ |
| Arvalis — Institut du végétal | 2 | https://www.arvalis.fr/ |
| Terres Inovia | 2 | https://www.terresinovia.fr/ |
| Institut de l'Élevage (Idele) | 2 | https://idele.fr/ |
| IFIP — Institut du porc | 2 | https://ifip.asso.fr/ |
| ITAVI — aviculture, cuniculture, pisciculture | 2 | https://www.itavi.asso.fr/ |
| CTIFL — fruits et légumes | 2 | https://www.ctifl.fr/ |
| IFV — Institut français de la vigne et du vin | 2 | https://www.vignevin.com/ |
| ASTREDHOR — horticulture | 2 | https://www.astredhor.fr/ |
| GEVES | 2 | https://www.geves.fr/ |
| AgroParisTech | 2 | https://www.agroparistech.fr/ |

### bio

| Source | Niveau | URL |
|---|---|---|
| ITAB — Institut technique de l'agriculture biologique | 2 | https://www.itab.asso.fr/ |
| FNAB | 3 | https://www.fnab.org/ |
| Commission européenne — Agriculture biologique | 1 | https://agriculture.ec.europa.eu/farming/organic-farming_en |
| Agence Bio | 1 | https://www.agencebio.org/ |
| IFOAM — Organics International | 3 | https://www.ifoam.bio/ |
| FiBL | 2 | https://www.fibl.org/ |

### syndicat

| Source | Niveau | URL |
|---|---|---|
| FNSEA | 3 | https://www.fnsea.fr/ |
| Jeunes Agriculteurs | 3 | https://www.jeunes-agriculteurs.fr/ |
| Coordination Rurale | 3 | https://www.coordinationrurale.fr/ |
| Confédération paysanne | 3 | https://www.confederationpaysanne.fr/ |
| MODEF | 3 | https://www.modef.fr/ |

### organisation_pro

| Source | Niveau | URL |
|---|---|---|
| La Coopération Agricole | 3 | https://www.lacooperationagricole.coop/ |
| FNCUMA | 3 | https://www.fncuma.fr/ |
| Réseau CIVAM | 3 | https://www.civam.org/ |
| Terre de Liens | 4 | https://terredeliens.org/ |

### ong

| Source | Niveau | URL |
|---|---|---|
| WWF France | 4 | https://www.wwf.fr/ |
| Greenpeace France | 4 | https://www.greenpeace.fr/ |
| France Nature Environnement | 4 | https://fne.asso.fr/ |
| Réseau Action Climat | 4 | https://reseauactionclimat.org/ |
| SOL — Alternatives agroécologiques et solidaires | 4 | https://www.sol-asso.fr/ |
| Agronomes et Vétérinaires Sans Frontières | 4 | https://www.avsf.org/ |
| CCFD-Terre Solidaire | 4 | https://ccfd-terresolidaire.org/ |
| Générations Futures | 4 | https://www.generations-futures.fr/ |
| Humanité et Biodiversité | 4 | https://www.humanite-biodiversite.fr/ |
| Les Amis de la Terre France | 4 | https://www.amisdelaterre.org/ |

### europe

| Source | Niveau | URL |
|---|---|---|
| Commission européenne — Agriculture | 1 | https://agriculture.ec.europa.eu/ |
| Eurostat | 1 | https://ec.europa.eu/eurostat |
| EUR-Lex | 1 | https://eur-lex.europa.eu/ |
| Parlement européen | 1 | https://www.europarl.europa.eu/ |
| EFSA | 1 | https://www.efsa.europa.eu/ |
| Agence européenne pour l'environnement | 1 | https://www.eea.europa.eu/ |
| Joint Research Centre | 2 | https://joint-research-centre.ec.europa.eu/ |
| EU CAP Network | 1 | https://eu-cap-network.ec.europa.eu/ |
| ECHA | 1 | https://echa.europa.eu/ |
| CPVO — Office communautaire des variétés végétales | 1 | https://cpvo.europa.eu/ |

### meteo_eau_sols

| Source | Niveau | URL |
|---|---|---|
| Copernicus | 1 | https://www.copernicus.eu/ |
| Météo-France | 1 | https://meteofrance.com/ |
| Données publiques Météo-France | 1 | https://donneespubliques.meteofrance.fr/ |
| Open-Meteo | 2 | https://open-meteo.com/ |
| Eaufrance | 1 | https://www.eaufrance.fr/ |
| Banque nationale des prélèvements en eau | 1 | https://bnpe.eaufrance.fr/ |
| BRGM | 2 | https://www.brgm.fr/ |
| Géoportail | 1 | https://www.geoportail.gouv.fr/ |
| InfoTerre | 1 | https://infoterre.brgm.fr/ |
| GIS Sol | 2 | https://www.gis-sol.fr/ |
| ESDAC — European Soil Data Centre | 2 | https://esdac.jrc.ec.europa.eu/ |

### ogm

| Source | Niveau | URL |
|---|---|---|
| Commission européenne — Sécurité alimentaire | 1 | https://food.ec.europa.eu/ |
| Convention sur la diversité biologique | 1 | https://www.cbd.int/ |

### international

| Source | Niveau | URL |
|---|---|---|
| FAO | 1 | https://www.fao.org/ |
| FAOSTAT | 1 | https://www.fao.org/faostat/ |
| Banque mondiale | 1 | https://www.worldbank.org/ |
| Données de la Banque mondiale (WDI) | 1 | https://data.worldbank.org/ |
| OCDE | 1 | https://www.oecd.org/ |
| OMC | 1 | https://www.wto.org/ |
| FIDA | 1 | https://www.ifad.org/ |
| Programme alimentaire mondial | 1 | https://www.wfp.org/ |
| ONU | 1 | https://www.un.org/ |
| PNUE | 1 | https://www.unep.org/ |
| OMS | 1 | https://www.who.int/ |
| OIT | 1 | https://www.ilo.org/ |
| CGIAR | 2 | https://www.cgiar.org/ |
| Codex Alimentarius | 1 | https://www.fao.org/fao-who-codexalimentarius/ |

### recherche_environnement

| Source | Niveau | URL |
|---|---|---|
| IFPRI | 2 | https://www.ifpri.org/ |
| World Resources Institute | 2 | https://www.wri.org/ |
| Our World in Data | 2 | https://ourworldindata.org/ |
| Global Forest Watch | 2 | https://www.globalforestwatch.org/ |
| GIEC (IPCC) | 1 | https://www.ipcc.ch/ |
| WRI Aqueduct | 2 | https://www.wri.org/aqueduct |
| Banque mondiale — Portail climat | 1 | https://climateknowledgeportal.worldbank.org/ |

### orientation

| Source | Niveau | URL |
|---|---|---|
| ONISEP | 1 | https://www.onisep.fr/ |
| Parcoursup | 1 | https://www.parcoursup.gouv.fr/ |
| Parcoursup — moteur de recherche des formations | 1 | https://dossier.parcoursup.fr/ |
| Chlorofil — enseignement agricole | 1 | https://chlorofil.fr/ |
| Ministère de l'Éducation nationale | 1 | https://www.education.gouv.fr/ |
| France Compétences | 1 | https://www.francecompetences.fr/ |
| France Travail | 1 | https://www.francetravail.fr/ |
| APEC | 3 | https://www.apec.fr/ |
| L'Institut Agro | 2 | https://www.institut-agro.fr/ |

### presse

| Source | Niveau | URL |
|---|---|---|
| L'Étudiant | 5 | https://www.letudiant.fr/ |
| La France Agricole | 5 | https://www.lafranceagricole.fr/ |
| Réussir | 5 | https://www.reussir.fr/ |
| Agra Presse | 5 | https://www.agra.fr/ |
| Terre-net | 5 | https://www.terre-net.fr/ |
| Web-agri | 5 | https://www.web-agri.fr/ |
| Pleinchamp | 5 | https://www.pleinchamp.com/ |
| WikiAgri | 5 | https://wikiagri.fr/ |
| Le Betteravier français | 5 | https://www.lebetteravier.fr/ |
