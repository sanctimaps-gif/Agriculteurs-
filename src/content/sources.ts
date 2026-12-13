import type { AccessMethod, Source, SourceCategory, SourceLevel } from "@/lib/types";

/**
 * Registre central des sources (cahier des charges, parties 25 et 26).
 *
 * IMPORTANT — honnêteté des statuts :
 * - `status: "a_verifier"` et `lastCheckedAt: null` tant que le script
 *   `npm run sources:check` (ou l'administration) n'a pas confirmé la disponibilité.
 * - `apiAvailable: "inconnu"` lorsque l'existence d'une API n'a pas été vérifiée.
 * - Seules les sources dont l'API a été effectivement appelée pendant le
 *   développement portent `apiAvailable: true` (Banque mondiale).
 */

const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");

interface Opts {
  org?: string;
  country?: string;
  lang?: string;
  types?: string[];
  access?: AccessMethod[];
  api?: boolean | "inconnu";
  freq?: string;
  licence?: string;
  note?: string;
  domain?: string;
}

function s(
  id: string,
  name: string,
  url: string,
  category: SourceCategory,
  level: SourceLevel,
  sections: string[],
  o: Opts = {},
): Source {
  return {
    id,
    name,
    organisation: o.org ?? name,
    url,
    domain: o.domain ?? host(url),
    category,
    country: o.country ?? "FR",
    language: o.lang ?? "fr",
    publicationTypes: o.types ?? ["pages web", "publications"],
    level,
    access: o.access ?? ["web"],
    apiAvailable: o.api ?? "inconnu",
    updateFrequency: o.freq ?? "variable",
    licence: o.licence ?? "À vérifier (conditions de réutilisation du site)",
    status: "a_verifier",
    lastCheckedAt: null,
    sections,
    note: o.note,
  };
}

const ALL_KNOWLEDGE = ["accueil", "decouvrir", "encyclopedie", "cultures", "elevage", "france", "sciences", "bibliotheque"];

export const SOURCES: Source[] = [
  // 25.1 — Institutions et administration (niveau 1)
  s("agriculture-gouv", "Ministère de l'Agriculture", "https://agriculture.gouv.fr/", "institution_fr", 1, [...ALL_KNOWLEDGE, "institutions", "reglementation", "revendications", "actualites", "alimentation", "orientation", "exploitation", "outils"], { types: ["communiqués", "dossiers", "textes"], freq: "continue" }),
  s("agreste", "Agreste — statistique agricole", "https://agreste.agriculture.gouv.fr/", "institution_fr", 1, ["chiffres", "france", "comparateurs", "bibliotheque", "encyclopedie", "cultures", "elevage"], { org: "Ministère de l'Agriculture (SSP)", types: ["statistiques", "recensements", "conjoncture"], access: ["open_data", "documents"], freq: "selon publication (conjoncture mensuelle, recensement décennal)", licence: "Licence Ouverte (à confirmer par jeu de données)" }),
  s("franceagrimer", "FranceAgriMer", "https://www.franceagrimer.fr/", "institution_fr", 1, ["institutions", "chiffres", "alimentation", "france", "reglementation"], { types: ["marchés", "prix", "aides"], access: ["web", "documents"] }),
  s("chambres-agriculture", "Chambres d'agriculture", "https://chambres-agriculture.fr/", "institution_fr", 1, ["institutions", "cultures", "elevage", "bio", "orientation", "exploitation", "france"], { types: ["guides techniques", "conseil"] }),
  s("inao", "INAO", "https://www.inao.gouv.fr/", "institution_fr", 1, ["institutions", "bio", "alimentation", "reglementation"], { types: ["signes de qualité", "cahiers des charges", "liste des organismes certificateurs"] }),
  s("asp", "ASP — Agence de services et de paiement", "https://www.asp.gouv.fr/", "institution_fr", 1, ["institutions", "reglementation"]),
  s("draaf", "DRAAF", "https://draaf.agriculture.gouv.fr/", "institution_fr", 1, ["institutions", "france", "reglementation"], { note: "Portail d'accès aux DRAAF régionales." }),
  s("legifrance", "Légifrance", "https://www.legifrance.gouv.fr/", "institution_fr", 1, ["reglementation", "institutions", "bio", "revendications"], { org: "DILA", types: ["textes législatifs et réglementaires"], access: ["web", "api"], api: "inconnu", freq: "quotidienne", note: "Une API (PISTE) existe côté État ; non configurée dans AgriTerre." }),
  s("bo-agri", "Bulletin officiel du ministère de l'Agriculture", "https://info.agriculture.gouv.fr/", "institution_fr", 1, ["reglementation", "institutions"]),
  s("datagouv", "data.gouv.fr", "https://www.data.gouv.fr/", "institution_fr", 1, ["chiffres", "france", "carte", "bibliotheque"], { org: "Etalab / DINUM", types: ["jeux de données"], access: ["open_data", "api"], api: "inconnu", licence: "Licence Ouverte (selon jeu de données)" }),
  s("insee", "INSEE", "https://www.insee.fr/", "institution_fr", 1, ["chiffres", "france", "alimentation"], { types: ["statistiques"], access: ["open_data", "web"] }),
  s("cese", "CESE", "https://www.lecese.fr/", "institution_fr", 1, ["institutions", "revendications"], { types: ["avis", "rapports"] }),
  s("assemblee", "Assemblée nationale", "https://www.assemblee-nationale.fr/", "institution_fr", 1, ["reglementation", "revendications", "institutions"], { types: ["textes", "rapports", "débats"] }),
  s("senat", "Sénat", "https://www.senat.fr/", "institution_fr", 1, ["reglementation", "revendications", "institutions"], { types: ["textes", "rapports", "débats"] }),
  s("msa", "MSA", "https://www.msa.fr/", "institution_fr", 1, ["institutions", "reglementation", "exploitation"]),
  s("safer", "SAFER", "https://www.safer.fr/", "institution_fr", 1, ["institutions", "reglementation", "france"]),
  s("ofb", "Office français de la biodiversité", "https://www.ofb.gouv.fr/", "institution_fr", 1, ["environnement", "eau", "institutions"]),
  s("ademe", "ADEME", "https://www.ademe.fr/", "institution_fr", 1, ["environnement", "institutions", "alimentation"], { types: ["études", "guides", "données"] }),
  s("ign", "IGN", "https://www.ign.fr/", "institution_fr", 1, ["carte", "institutions"], { types: ["données géographiques"], access: ["open_data", "api"], api: "inconnu" }),

  // Recherche et instituts techniques (niveau 2)
  s("inrae", "INRAE", "https://www.inrae.fr/", "recherche", 2, [...ALL_KNOWLEDGE, "sols", "environnement", "eau", "bio", "comparateurs", "institutions", "alimentation"], { types: ["publications scientifiques", "dossiers", "expertises"] }),
  s("cirad", "CIRAD", "https://www.cirad.fr/", "recherche", 2, ["sciences", "monde", "cultures"]),
  s("cnrs", "CNRS", "https://www.cnrs.fr/", "recherche", 2, ["sciences", "environnement"]),
  s("ird", "IRD", "https://www.ird.fr/", "recherche", 2, ["sciences", "monde"]),
  s("anses", "ANSES", "https://www.anses.fr/", "institution_fr", 1, ["alimentation", "elevage", "comparateurs", "institutions", "bio"], { types: ["avis", "expertises", "autorisations"] }),
  s("arvalis", "Arvalis — Institut du végétal", "https://www.arvalis.fr/", "recherche", 2, ["cultures", "encyclopedie", "outils", "sols"], { types: ["fiches techniques", "essais"] }),
  s("terres-inovia", "Terres Inovia", "https://www.terresinovia.fr/", "recherche", 2, ["cultures", "encyclopedie"], { types: ["fiches techniques (oléagineux, protéagineux, chanvre)"] }),
  s("idele", "Institut de l'Élevage (Idele)", "https://idele.fr/", "recherche", 2, ["elevage", "encyclopedie"]),
  s("ifip", "IFIP — Institut du porc", "https://ifip.asso.fr/", "recherche", 2, ["elevage", "encyclopedie"]),
  s("itavi", "ITAVI — aviculture, cuniculture, pisciculture", "https://www.itavi.asso.fr/", "recherche", 2, ["elevage", "encyclopedie"]),
  s("ctifl", "CTIFL — fruits et légumes", "https://www.ctifl.fr/", "recherche", 2, ["cultures", "encyclopedie"]),
  s("ifv", "IFV — Institut français de la vigne et du vin", "https://www.vignevin.com/", "recherche", 2, ["cultures", "encyclopedie"]),
  s("itab", "ITAB — Institut technique de l'agriculture biologique", "https://www.itab.asso.fr/", "bio", 2, ["bio", "cultures", "elevage", "comparateurs"]),
  s("astredhor", "ASTREDHOR — horticulture", "https://www.astredhor.fr/", "recherche", 2, ["cultures"]),
  s("geves", "GEVES", "https://www.geves.fr/", "recherche", 2, ["cultures", "comparateurs", "institutions", "sciences"], { types: ["variétés", "semences"] }),
  s("agroparistech", "AgroParisTech", "https://www.agroparistech.fr/", "recherche", 2, ["sciences", "orientation"]),

  // Syndicats et organisations professionnelles (niveau 3)
  s("fnsea", "FNSEA", "https://www.fnsea.fr/", "syndicat", 3, ["organisations", "revendications"], { types: ["communiqués", "positions"], note: "Source primaire pour ses propres positions." }),
  s("ja", "Jeunes Agriculteurs", "https://www.jeunes-agriculteurs.fr/", "syndicat", 3, ["organisations", "revendications", "orientation"], { note: "Source primaire pour ses propres positions." }),
  s("cr", "Coordination Rurale", "https://www.coordinationrurale.fr/", "syndicat", 3, ["organisations", "revendications"], { note: "Source primaire pour ses propres positions." }),
  s("confpay", "Confédération paysanne", "https://www.confederationpaysanne.fr/", "syndicat", 3, ["organisations", "revendications"], { note: "Source primaire pour ses propres positions." }),
  s("modef", "MODEF", "https://www.modef.fr/", "syndicat", 3, ["organisations", "revendications"], { note: "Source primaire pour ses propres positions." }),
  s("coop-agricole", "La Coopération Agricole", "https://www.lacooperationagricole.coop/", "organisation_pro", 3, ["organisations", "alimentation"]),
  s("fnab", "FNAB", "https://www.fnab.org/", "bio", 3, ["bio", "organisations"]),
  s("fncuma", "FNCUMA", "https://www.fncuma.fr/", "organisation_pro", 3, ["organisations", "materiel"]),
  s("civam", "Réseau CIVAM", "https://www.civam.org/", "organisation_pro", 3, ["organisations", "environnement"]),
  s("terre-de-liens", "Terre de Liens", "https://terredeliens.org/", "organisation_pro", 4, ["organisations"]),

  // ONG et associations (niveau 4)
  s("wwf-fr", "WWF France", "https://www.wwf.fr/", "ong", 4, ["organisations", "environnement"], { note: "Source primaire pour ses campagnes." }),
  s("greenpeace-fr", "Greenpeace France", "https://www.greenpeace.fr/", "ong", 4, ["organisations", "environnement"], { note: "Source primaire pour ses campagnes." }),
  s("fne", "France Nature Environnement", "https://fne.asso.fr/", "ong", 4, ["organisations", "environnement", "eau"]),
  s("rac", "Réseau Action Climat", "https://reseauactionclimat.org/", "ong", 4, ["organisations", "environnement"]),
  s("sol", "SOL — Alternatives agroécologiques et solidaires", "https://www.sol-asso.fr/", "ong", 4, ["organisations"]),
  s("avsf", "Agronomes et Vétérinaires Sans Frontières", "https://www.avsf.org/", "ong", 4, ["organisations", "monde"]),
  s("ccfd", "CCFD-Terre Solidaire", "https://ccfd-terresolidaire.org/", "ong", 4, ["organisations", "monde"]),
  s("generations-futures", "Générations Futures", "https://www.generations-futures.fr/", "ong", 4, ["organisations", "environnement"]),
  s("humanite-biodiversite", "Humanité et Biodiversité", "https://www.humanite-biodiversite.fr/", "ong", 4, ["organisations", "environnement"]),
  s("amis-terre", "Les Amis de la Terre France", "https://www.amisdelaterre.org/", "ong", 4, ["organisations", "environnement"]),

  // 25.2 — Europe (niveau 1)
  s("ec-agri", "Commission européenne — Agriculture", "https://agriculture.ec.europa.eu/", "europe", 1, ["europe", "reglementation", "bio", "chiffres"], { org: "Commission européenne (DG AGRI)", country: "UE", lang: "multi" }),
  s("eurostat", "Eurostat", "https://ec.europa.eu/eurostat", "europe", 1, ["europe", "chiffres", "comparateurs", "bio"], { org: "Commission européenne", country: "UE", lang: "multi", access: ["api", "open_data"], api: "inconnu", note: "API publique documentée ; connecteur AgriTerre non encore développé.", domain: "ec.europa.eu" }),
  s("eurlex", "EUR-Lex", "https://eur-lex.europa.eu/", "europe", 1, ["reglementation", "europe", "bio", "comparateurs"], { org: "Office des publications de l'UE", country: "UE", lang: "multi", types: ["droit de l'UE"] }),
  s("europarl", "Parlement européen", "https://www.europarl.europa.eu/", "europe", 1, ["europe", "reglementation"], { country: "UE", lang: "multi" }),
  s("efsa", "EFSA", "https://www.efsa.europa.eu/", "europe", 1, ["europe", "alimentation", "comparateurs", "elevage"], { country: "UE", lang: "en", types: ["avis scientifiques"] }),
  s("eea", "Agence européenne pour l'environnement", "https://www.eea.europa.eu/", "europe", 1, ["europe", "environnement", "eau"], { country: "UE", lang: "multi" }),
  s("jrc", "Joint Research Centre", "https://joint-research-centre.ec.europa.eu/", "europe", 2, ["europe", "sciences", "sols"], { country: "UE", lang: "en" }),
  s("eu-cap-network", "EU CAP Network", "https://eu-cap-network.ec.europa.eu/", "europe", 1, ["europe", "reglementation"], { country: "UE", lang: "multi" }),
  s("echa", "ECHA", "https://echa.europa.eu/", "europe", 1, ["europe", "reglementation", "environnement"], { country: "UE", lang: "multi" }),
  s("copernicus", "Copernicus", "https://www.copernicus.eu/", "meteo_eau_sols", 1, ["europe", "meteo", "carte", "environnement"], { country: "UE", lang: "multi", access: ["open_data", "api"] }),
  s("cpvo", "CPVO — Office communautaire des variétés végétales", "https://cpvo.europa.eu/", "europe", 1, ["europe", "cultures", "comparateurs"], { country: "UE", lang: "multi" }),
  s("ec-food", "Commission européenne — Sécurité alimentaire", "https://food.ec.europa.eu/", "ogm", 1, ["comparateurs", "alimentation", "europe"], { country: "UE", lang: "multi" }),
  s("ec-bio", "Commission européenne — Agriculture biologique", "https://agriculture.ec.europa.eu/farming/organic-farming_en", "bio", 1, ["bio", "europe"], { country: "UE", lang: "multi", domain: "agriculture.ec.europa.eu" }),

  // 25.3 — International
  s("fao", "FAO", "https://www.fao.org/", "international", 1, ["monde", "chiffres", "bio", "comparateurs", "alimentation", "sciences", ...ALL_KNOWLEDGE], { country: "INT", lang: "multi" }),
  s("faostat", "FAOSTAT", "https://www.fao.org/faostat/", "international", 1, ["monde", "chiffres", "comparateurs"], { org: "FAO", country: "INT", lang: "multi", access: ["api", "open_data"], api: "inconnu", licence: "CC BY 4.0 (à confirmer)", note: "Connecteur non encore développé : l'hôte de l'API n'est pas joignable depuis l'environnement de développement.", domain: "fao.org" }),
  s("worldbank", "Banque mondiale", "https://www.worldbank.org/", "international", 1, ["monde", "chiffres"], { country: "INT", lang: "multi" }),
  { ...s("worldbank-data", "Données de la Banque mondiale (WDI)", "https://data.worldbank.org/", "international", 1, ["monde", "chiffres", "comparateurs", "france", "europe", "environnement", "eau"], { org: "Banque mondiale", country: "INT", lang: "en", access: ["api", "open_data"], api: true, freq: "selon mise à jour des WDI", licence: "CC BY 4.0", note: "API api.worldbank.org/v2 appelée en direct par AgriTerre (connecteur opérationnel)." }), status: "verifie", lastCheckedAt: "2026-12-12" },
  s("oecd", "OCDE", "https://www.oecd.org/", "international", 1, ["monde", "comparateurs", "chiffres"], { country: "INT", lang: "multi" }),
  s("wto", "OMC", "https://www.wto.org/", "international", 1, ["monde", "reglementation"], { country: "INT", lang: "multi" }),
  s("ifad", "FIDA", "https://www.ifad.org/", "international", 1, ["monde"], { country: "INT", lang: "multi" }),
  s("wfp", "Programme alimentaire mondial", "https://www.wfp.org/", "international", 1, ["monde", "alimentation"], { country: "INT", lang: "multi" }),
  s("un", "ONU", "https://www.un.org/", "international", 1, ["monde"], { country: "INT", lang: "multi" }),
  s("unep", "PNUE", "https://www.unep.org/", "international", 1, ["monde", "environnement"], { country: "INT", lang: "multi" }),
  s("who", "OMS", "https://www.who.int/", "international", 1, ["monde", "alimentation"], { country: "INT", lang: "multi" }),
  s("ilo", "OIT", "https://www.ilo.org/", "international", 1, ["monde", "chiffres"], { country: "INT", lang: "multi" }),
  s("cgiar", "CGIAR", "https://www.cgiar.org/", "international", 2, ["monde", "sciences"], { country: "INT", lang: "en" }),
  s("codex", "Codex Alimentarius", "https://www.fao.org/fao-who-codexalimentarius/", "international", 1, ["monde", "alimentation", "reglementation"], { org: "FAO / OMS", country: "INT", lang: "multi", domain: "fao.org" }),
  s("ifpri", "IFPRI", "https://www.ifpri.org/", "recherche_environnement", 2, ["monde", "sciences", "comparateurs"], { country: "INT", lang: "en" }),
  s("wri", "World Resources Institute", "https://www.wri.org/", "recherche_environnement", 2, ["monde", "environnement", "eau"], { country: "INT", lang: "en" }),
  s("owid", "Our World in Data", "https://ourworldindata.org/", "recherche_environnement", 2, ["monde", "chiffres", "comparateurs", "environnement"], { country: "INT", lang: "en", access: ["open_data"], licence: "CC BY 4.0 (à confirmer)", note: "Agrège des données d'autres producteurs : toujours remonter à la source primaire." }),
  s("gfw", "Global Forest Watch", "https://www.globalforestwatch.org/", "recherche_environnement", 2, ["monde", "environnement", "carte"], { country: "INT", lang: "en" }),
  s("ipcc", "GIEC (IPCC)", "https://www.ipcc.ch/", "recherche_environnement", 1, ["environnement", "monde", "sciences"], { country: "INT", lang: "multi", types: ["rapports d'évaluation"] }),
  s("aqueduct", "WRI Aqueduct", "https://www.wri.org/aqueduct", "recherche_environnement", 2, ["eau", "monde"], { country: "INT", lang: "en", domain: "wri.org" }),
  s("wb-climate", "Banque mondiale — Portail climat", "https://climateknowledgeportal.worldbank.org/", "recherche_environnement", 1, ["environnement", "meteo", "monde"], { country: "INT", lang: "en" }),

  // 25.4 — Bio
  s("agencebio", "Agence Bio", "https://www.agencebio.org/", "bio", 1, ["bio", "chiffres"], { types: ["chiffres du bio", "annuaire"], note: "Groupement d'intérêt public, source de référence des chiffres du bio en France." }),
  s("ifoam", "IFOAM — Organics International", "https://www.ifoam.bio/", "bio", 3, ["bio", "monde"], { country: "INT", lang: "en" }),
  s("fibl", "FiBL", "https://www.fibl.org/", "bio", 2, ["bio", "monde", "comparateurs"], { country: "CH", lang: "multi", types: ["recherche", "statistiques mondiales du bio"] }),

  // 25.5 — OGM
  s("cbd", "Convention sur la diversité biologique", "https://www.cbd.int/", "ogm", 1, ["comparateurs", "environnement"], { country: "INT", lang: "multi" }),

  // 25.6 — Orientation
  s("onisep", "ONISEP", "https://www.onisep.fr/", "orientation", 1, ["orientation", "decouvrir"], { types: ["fiches métiers", "fiches formations"] }),
  s("parcoursup", "Parcoursup", "https://www.parcoursup.gouv.fr/", "orientation", 1, ["orientation"], { types: ["plateforme d'admission"], note: "AgriTerre ne dépose aucun dossier et ne demande jamais d'identifiants." }),
  s("parcoursup-dossier", "Parcoursup — moteur de recherche des formations", "https://dossier.parcoursup.fr/", "orientation", 1, ["orientation"]),
  s("chlorofil", "Chlorofil — enseignement agricole", "https://chlorofil.fr/", "orientation", 1, ["orientation"], { org: "Ministère de l'Agriculture" }),
  s("education", "Ministère de l'Éducation nationale", "https://www.education.gouv.fr/", "orientation", 1, ["orientation"]),
  s("francecompetences", "France Compétences", "https://www.francecompetences.fr/", "orientation", 1, ["orientation"], { types: ["RNCP", "certifications"] }),
  s("francetravail", "France Travail", "https://www.francetravail.fr/", "orientation", 1, ["orientation"]),
  s("apec", "APEC", "https://www.apec.fr/", "orientation", 3, ["orientation"]),
  s("letudiant", "L'Étudiant", "https://www.letudiant.fr/", "presse", 5, ["orientation"]),
  s("institut-agro", "L'Institut Agro", "https://www.institut-agro.fr/", "orientation", 2, ["orientation", "sciences"]),

  // 25.7 — Météo, eau, sols
  s("meteofrance", "Météo-France", "https://meteofrance.com/", "meteo_eau_sols", 1, ["meteo"], { note: "Les données publiques nécessitent une clé d'API (portail API Météo-France) : non configurée." }),
  s("meteofrance-data", "Données publiques Météo-France", "https://donneespubliques.meteofrance.fr/", "meteo_eau_sols", 1, ["meteo"], { access: ["open_data", "api"] }),
  { ...s("open-meteo", "Open-Meteo", "https://open-meteo.com/", "meteo_eau_sols", 2, ["meteo", "exploitation"], { org: "Open-Meteo (agrège des modèles de services météorologiques nationaux, dont Météo-France)", country: "INT", lang: "en", access: ["api"], api: true, freq: "horaire", licence: "CC BY 4.0 (données) — usage non commercial gratuit", note: "Connecteur AgriTerre opérationnel (prévisions et géocodage appelés depuis le navigateur ; testé le 2026-12-13). Usage commercial : clé API Open-Meteo requise." }), status: "verifie", lastCheckedAt: "2026-12-13" },
  s("eaufrance", "Eaufrance", "https://www.eaufrance.fr/", "meteo_eau_sols", 1, ["eau", "environnement"]),
  s("bnpe", "Banque nationale des prélèvements en eau", "https://bnpe.eaufrance.fr/", "meteo_eau_sols", 1, ["eau"], { access: ["open_data"] }),
  s("brgm", "BRGM", "https://www.brgm.fr/", "meteo_eau_sols", 2, ["eau", "sols"]),
  s("geoportail", "Géoportail", "https://www.geoportail.gouv.fr/", "meteo_eau_sols", 1, ["carte", "sols"]),
  s("infoterre", "InfoTerre", "https://infoterre.brgm.fr/", "meteo_eau_sols", 1, ["sols", "eau", "carte"]),
  s("gissol", "GIS Sol", "https://www.gis-sol.fr/", "meteo_eau_sols", 2, ["sols"]),
  s("esdac", "ESDAC — European Soil Data Centre", "https://esdac.jrc.ec.europa.eu/", "meteo_eau_sols", 2, ["sols", "europe"], { country: "UE", lang: "en" }),

  // 25.8 — Presse (niveau 5 : suivi de l'actualité, pas source primaire)
  s("france-agricole", "La France Agricole", "https://www.lafranceagricole.fr/", "presse", 5, ["actualites", "revendications"], { access: ["web", "rss"], note: "Peut comporter des contenus payants : ne jamais contourner." }),
  s("reussir", "Réussir", "https://www.reussir.fr/", "presse", 5, ["actualites"], { access: ["web", "rss"] }),
  s("agra", "Agra Presse", "https://www.agra.fr/", "presse", 5, ["actualites"], { note: "Contenus majoritairement sur abonnement." }),
  s("terre-net", "Terre-net", "https://www.terre-net.fr/", "presse", 5, ["actualites"], { access: ["web", "rss"] }),
  s("web-agri", "Web-agri", "https://www.web-agri.fr/", "presse", 5, ["actualites"], { access: ["web", "rss"] }),
  s("pleinchamp", "Pleinchamp", "https://www.pleinchamp.com/", "presse", 5, ["actualites"]),
  s("wikiagri", "WikiAgri", "https://wikiagri.fr/", "presse", 5, ["actualites"]),
  s("betteravier", "Le Betteravier français", "https://www.lebetteravier.fr/", "presse", 5, ["actualites"]),
];

export const SOURCE_LEVEL_LABELS: Record<number, string> = {
  1: "Institutions et données officielles",
  2: "Recherche et instituts",
  3: "Organisations professionnelles",
  4: "ONG et associations",
  5: "Médias et presse",
};

export const SOURCE_STATUS_LABELS: Record<string, string> = {
  verifie: "Vérifié",
  a_verifier: "À vérifier",
  ancien: "Ancien",
  incomplet: "Incomplet",
  indisponible: "Indisponible",
  conteste: "Contesté",
  archive: "Archivé",
};

export const CATEGORY_LABELS: Record<SourceCategory, string> = {
  institution_fr: "Institutions françaises",
  recherche: "Recherche et instituts techniques",
  syndicat: "Syndicats agricoles",
  organisation_pro: "Organisations professionnelles",
  ong: "ONG et associations",
  europe: "Union européenne",
  international: "International",
  recherche_environnement: "Recherche et environnement mondial",
  bio: "Agriculture biologique",
  ogm: "OGM et biotechnologies",
  orientation: "Orientation et formations",
  meteo_eau_sols: "Météo, eau et sols",
  presse: "Presse agricole",
};

export function getSource(id: string): Source | undefined {
  return SOURCES.find((s) => s.id === id);
}
