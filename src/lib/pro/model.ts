import { z } from "zod";

/**
 * AgriTerre Exploitation — modèle de données de l'espace professionnel.
 *
 * Une seule source de vérité : chaque collection est décrite par ses champs (libellé, type,
 * unité, caractère obligatoire ou facultatif, affichage en mode avancé). Le schéma de validation
 * zod et les formulaires sont générés à partir de cette description.
 * Correspondance avec les tables Supabase : voir docs/DATA_DICTIONARY.md (migrations 0002 et 0009).
 */

export const COLLECTION_KEYS = ["sites", "members", "plots", "campaigns", "crops", "activities", "templates", "observations", "soilAnalyses", "harvests", "groups", "animals", "livestockEvents", "equipment", "maintenance", "inventory", "movements", "expenses", "revenues", "documents", "tasks", "installations", "irrigation", "rotations", "simulations"] as const;
export type CollectionId = (typeof COLLECTION_KEYS)[number];

export type FieldType = "text" | "textarea" | "number" | "date" | "time" | "select" | "ref" | "bool" | "tags" | "files" | "geometry";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  unit?: string;
  options?: readonly (readonly [string, string])[];
  /** Collection référencée (type "ref") */
  ref?: CollectionId;
  min?: number;
  max?: number;
  help?: string;
  /** Champ masqué en mode simplifié (affiché par « Plus de champs ») */
  advanced?: boolean;
  /** Affiché seulement si la condition est vraie pour le brouillon */
  showIf?: (draft: Record<string, unknown>) => boolean;
}

export type Category =
  | "exploitation" | "parcelles" | "cultures" | "interventions" | "sols" | "elevage"
  | "materiel" | "stocks" | "recoltes" | "eau" | "economie" | "documents" | "calendrier";

export const CATEGORY_LABELS: Record<Category, string> = {
  exploitation: "Exploitation et organisation",
  parcelles: "Parcelles",
  cultures: "Cultures et campagnes",
  interventions: "Interventions",
  sols: "Sols et analyses",
  elevage: "Élevage",
  materiel: "Matériel",
  stocks: "Stocks",
  recoltes: "Récoltes",
  eau: "Eau et irrigation",
  economie: "Données économiques",
  documents: "Documents",
  calendrier: "Calendrier et tâches",
};

const o = <T extends string>(...pairs: [T, string][]) => pairs as readonly (readonly [T, string])[];

export const NATURE_VALEUR = o(["mesure", "Mesuré"], ["declare", "Déclaré"], ["estime", "Estimé"], ["prevision", "Prévisionnel"]);
export const NATURE_MONTANT = o(["reel", "Réel (facture, relevé)"], ["estime", "Estimé"], ["prevision", "Prévisionnel"]);

export const PLOT_KINDS = o(["parcelle", "Parcelle"], ["planche", "Planche"], ["serre", "Serre / abri"], ["rang", "Rang / bloc"], ["prairie", "Prairie"], ["autre", "Autre"]);
export const ACTIVITY_TYPES = o(
  ["travail_sol", "Travail du sol"], ["semis", "Semis"], ["plantation", "Plantation"], ["fertilisation", "Fertilisation"],
  ["traitement", "Traitement (produit réglementé)"], ["irrigation", "Irrigation"], ["entretien", "Entretien"], ["observation", "Observation"],
  ["recolte", "Récolte"], ["transport", "Transport"], ["maintenance", "Maintenance"], ["batiment", "Intervention sur bâtiment"],
  ["elevage", "Intervention sur élevage"], ["autre", "Autre"],
);
export const UNITS = o(["kg", "kg"], ["t", "t"], ["q", "q"], ["l", "L"], ["m3", "m³"], ["unite", "unité"], ["sac", "sac"], ["dose", "dose"], ["botte", "botte"], ["h", "heure"], ["ha", "ha"]);

const plotRelated = (d: Record<string, unknown>) => d.type !== "maintenance" && d.type !== "batiment" && d.type !== "elevage";
const usesProduct = (d: Record<string, unknown>) => ["semis", "plantation", "fertilisation", "traitement", "irrigation", "elevage", "entretien", "autre"].includes(String(d.type));

export const COLLECTIONS = {
  sites: {
    label: "Sites et unités", singular: "site", category: "exploitation",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "kind", label: "Type", type: "select", required: true, options: o(["siege", "Siège"], ["site", "Site de production"], ["batiment", "Bâtiment"], ["serre", "Serre"], ["depot", "Dépôt"], ["stockage", "Zone de stockage"], ["atelier", "Atelier"]) },
      { key: "lat", label: "Latitude", type: "number", min: -90, max: 90, advanced: true, help: "Utilisée pour la météo du site. Reste sur votre appareil." },
      { key: "lon", label: "Longitude", type: "number", min: -180, max: 180, advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  members: {
    label: "Membres", singular: "membre", category: "exploitation",
    fields: [
      { key: "name", label: "Nom ou prénom", type: "text", required: true, help: "Aucune autre donnée personnelle n'est demandée." },
      { key: "role", label: "Rôle", type: "select", required: true, options: o(["proprietaire", "Responsable"], ["associe", "Associé"], ["salarie", "Salarié"], ["famille", "Membre de la famille"], ["stagiaire", "Stagiaire"], ["conseiller", "Conseiller"], ["comptable", "Comptable"], ["prestataire", "Prestataire autorisé"]) },
      { key: "active", label: "Actif", type: "bool" },
    ],
  },
  plots: {
    label: "Parcelles", singular: "parcelle", category: "parcelles",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "kind", label: "Type d'unité", type: "select", options: PLOT_KINDS },
      { key: "areaHa", label: "Surface", type: "number", unit: "ha", min: 0, help: "Calculée automatiquement si vous dessinez la parcelle." },
      { key: "siteId", label: "Site", type: "ref", ref: "sites", advanced: true },
      { key: "soilType", label: "Type de sol connu", type: "text", advanced: true },
      { key: "slopePct", label: "Pente", type: "number", unit: "%", min: 0, max: 100, advanced: true },
      { key: "irrigated", label: "Irrigable", type: "bool", advanced: true },
      { key: "organicStatus", label: "Statut bio", type: "select", advanced: true, options: o(["conventionnel", "Conventionnel"], ["conversion", "En conversion"], ["bio", "Biologique"]) },
      { key: "conversionStart", label: "Début de conversion", type: "date", advanced: true, showIf: (d) => d.organicStatus === "conversion" },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
      { key: "photos", label: "Photos", type: "files", advanced: true },
      { key: "geometry", label: "Contour", type: "geometry", help: "Dessiné sur la carte ou importé (GeoJSON). Ce contour n'a aucune valeur juridique." },
    ],
  },
  campaigns: {
    label: "Campagnes", singular: "campagne", category: "cultures",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true, help: "Ex. : Campagne 2027, Printemps-été 2027" },
      { key: "start", label: "Début", type: "date", required: true },
      { key: "end", label: "Fin", type: "date", required: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  crops: {
    label: "Cultures", singular: "culture", category: "cultures",
    fields: [
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots", required: true },
      { key: "campaignId", label: "Campagne", type: "ref", ref: "campaigns", required: true },
      { key: "species", label: "Culture", type: "text", required: true, help: "Ex. : blé tendre, tomate, vigne" },
      { key: "variety", label: "Variété", type: "text" },
      { key: "status", label: "État", type: "select", options: o(["prevue", "Prévue"], ["en_place", "En place"], ["recoltee", "Récoltée"], ["abandonnee", "Abandonnée"]) },
      { key: "areaHa", label: "Surface", type: "number", unit: "ha", min: 0, help: "Par défaut : surface de la parcelle." },
      { key: "sowingDate", label: "Semis ou plantation", type: "date" },
      { key: "harvestPlanned", label: "Récolte prévue", type: "date", advanced: true },
      { key: "stage", label: "Stade connu", type: "text", advanced: true },
      { key: "cover", label: "Couvert végétal / interculture", type: "bool", advanced: true },
      { key: "objective", label: "Objectif de production", type: "number", advanced: true, help: "Prévisionnel : jamais affiché comme un résultat." },
      { key: "objectiveUnit", label: "Unité de l'objectif", type: "select", options: o(["q/ha", "q/ha"], ["t/ha", "t/ha"], ["kg", "kg"], ["hl/ha", "hl/ha"]), advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  activities: {
    label: "Interventions", singular: "intervention", category: "interventions",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "type", label: "Type d'opération", type: "select", required: true, options: ACTIVITY_TYPES },
      { key: "plotId", label: "Parcelle ou atelier", type: "ref", ref: "plots", showIf: plotRelated },
      { key: "cropId", label: "Culture concernée", type: "ref", ref: "crops", showIf: plotRelated, advanced: true },
      { key: "groupId", label: "Lot d'animaux", type: "ref", ref: "groups", showIf: (d) => d.type === "elevage" },
      { key: "equipmentId", label: "Matériel", type: "ref", ref: "equipment" },
      { key: "product", label: "Produit ou intrant", type: "text", showIf: usesProduct },
      { key: "itemId", label: "Article du stock (sortie automatique)", type: "ref", ref: "inventory", showIf: usesProduct, advanced: true },
      { key: "quantity", label: "Quantité utilisée", type: "number", min: 0, showIf: usesProduct },
      { key: "unit", label: "Unité", type: "select", options: UNITS, showIf: usesProduct },
      { key: "amm", label: "N° d'AMM du produit", type: "text", showIf: (d) => d.type === "traitement", help: "À relever sur l'étiquette. AgriTerre ne vérifie pas l'autorisation d'un produit." },
      { key: "areaHa", label: "Surface concernée", type: "number", unit: "ha", min: 0, showIf: plotRelated, advanced: true },
      { key: "time", label: "Heure", type: "time", advanced: true },
      { key: "operator", label: "Opérateur", type: "ref", ref: "members", advanced: true },
      { key: "durationH", label: "Durée", type: "number", unit: "h", min: 0, advanced: true },
      { key: "cost", label: "Coût", type: "number", unit: "€", min: 0, advanced: true },
      { key: "costNature", label: "Nature du coût", type: "select", options: NATURE_MONTANT, advanced: true },
      { key: "weather", label: "Conditions météo", type: "text", advanced: true },
      { key: "notes", label: "Commentaire", type: "textarea" },
      { key: "photos", label: "Photos", type: "files", advanced: true },
    ],
  },
  templates: {
    label: "Modèles d'intervention", singular: "modèle", category: "interventions",
    fields: [
      { key: "name", label: "Nom du modèle", type: "text", required: true },
      { key: "type", label: "Type d'opération", type: "select", required: true, options: ACTIVITY_TYPES },
      { key: "product", label: "Produit", type: "text" },
      { key: "quantity", label: "Quantité", type: "number", min: 0 },
      { key: "unit", label: "Unité", type: "select", options: UNITS },
      { key: "equipmentId", label: "Matériel", type: "ref", ref: "equipment" },
      { key: "durationH", label: "Durée", type: "number", unit: "h", min: 0 },
      { key: "notes", label: "Commentaire", type: "textarea" },
    ],
  },
  observations: {
    label: "Observations", singular: "observation", category: "cultures",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "category", label: "Catégorie", type: "select", required: true, options: o(["stade", "Stade"], ["maladie", "Symptôme (maladie ?)"], ["ravageur", "Ravageur"], ["adventice", "Adventice"], ["carence", "Carence ?"], ["meteo", "Dégât météo"], ["sol", "Sol"], ["animal", "Animal / bien-être"], ["autre", "Autre"]) },
      { key: "description", label: "Ce que j'observe", type: "textarea", required: true, help: "Décrivez les faits : une observation n'est pas un diagnostic." },
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots" },
      { key: "groupId", label: "Lot d'animaux", type: "ref", ref: "groups", advanced: true },
      { key: "severity", label: "Intensité (0-5)", type: "number", min: 0, max: 5, advanced: true },
      { key: "photos", label: "Photos", type: "files" },
    ],
  },
  soilAnalyses: {
    label: "Analyses de sol", singular: "analyse", category: "sols",
    fields: [
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots", required: true },
      { key: "sampledOn", label: "Date de prélèvement", type: "date", required: true },
      { key: "laboratory", label: "Laboratoire", type: "text" },
      { key: "nature", label: "Nature", type: "select", required: true, options: o(["mesure", "Analyse de laboratoire (mesure)"], ["estime", "Estimation (non mesurée)"]) },
      { key: "texture", label: "Texture", type: "text" },
      { key: "ph", label: "pH eau", type: "number", min: 0, max: 14 },
      { key: "omPct", label: "Matière organique", type: "number", unit: "%", min: 0, max: 100 },
      { key: "cec", label: "CEC", type: "number", unit: "méq/100 g", min: 0, advanced: true },
      { key: "p2o5", label: "P₂O₅", type: "number", unit: "mg/kg", min: 0, advanced: true },
      { key: "k2o", label: "K₂O", type: "number", unit: "mg/kg", min: 0, advanced: true },
      { key: "mgo", label: "MgO", type: "number", unit: "mg/kg", min: 0, advanced: true },
      { key: "limestonePct", label: "Calcaire total", type: "number", unit: "%", min: 0, max: 100, advanced: true },
      { key: "depthCm", label: "Profondeur exploitable", type: "number", unit: "cm", min: 0, advanced: true },
      { key: "method", label: "Méthodes et unités du laboratoire", type: "textarea", advanced: true, help: "Les méthodes d'extraction changent les valeurs : recopiez-les depuis le rapport." },
      { key: "documentId", label: "Rapport", type: "ref", ref: "documents", advanced: true },
    ],
  },
  harvests: {
    label: "Récoltes", singular: "récolte", category: "recoltes",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots", required: true },
      { key: "cropId", label: "Culture", type: "ref", ref: "crops" },
      { key: "quantity", label: "Quantité", type: "number", required: true, min: 0 },
      { key: "unit", label: "Unité", type: "select", required: true, options: o(["t", "t"], ["q", "q"], ["kg", "kg"], ["hl", "hl"], ["unite", "unités"], ["botte", "bottes"]) },
      { key: "nature", label: "Nature de la quantité", type: "select", required: true, options: NATURE_VALEUR },
      { key: "areaHa", label: "Surface récoltée", type: "number", unit: "ha", min: 0, help: "Nécessaire au calcul du rendement." },
      { key: "quality", label: "Qualité", type: "text", advanced: true },
      { key: "moisturePct", label: "Humidité", type: "number", unit: "%", min: 0, max: 100, advanced: true },
      { key: "destination", label: "Destination", type: "text", advanced: true },
      { key: "itemId", label: "Stock d'entrée (entrée automatique)", type: "ref", ref: "inventory", advanced: true },
      { key: "losses", label: "Pertes", type: "number", min: 0, advanced: true },
      { key: "notes", label: "Observations", type: "textarea", advanced: true },
    ],
  },
  groups: {
    label: "Lots et troupeaux", singular: "lot", category: "elevage",
    fields: [
      { key: "name", label: "Nom du lot", type: "text", required: true },
      { key: "species", label: "Espèce", type: "select", required: true, options: o(["bovin", "Bovins"], ["ovin", "Ovins"], ["caprin", "Caprins"], ["porcin", "Porcins"], ["volaille", "Volailles"], ["equin", "Équins"], ["lapin", "Lapins"], ["abeille", "Abeilles"], ["poisson", "Poissons"], ["autre", "Autre"]) },
      { key: "headCount", label: "Effectif déclaré", type: "number", min: 0, help: "Si vous enregistrez les animaux un par un, l'effectif est aussi calculé." },
      { key: "production", label: "Production", type: "select", options: o(["lait", "Lait"], ["viande", "Viande"], ["oeufs", "Œufs"], ["laine", "Laine"], ["reproduction", "Reproduction"], ["mixte", "Mixte"], ["autre", "Autre"]) },
      { key: "siteId", label: "Bâtiment ou site", type: "ref", ref: "sites", advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  animals: {
    label: "Animaux", singular: "animal", category: "elevage",
    fields: [
      { key: "identifier", label: "Identifiant", type: "text", required: true, help: "Numéro national ou interne, tel qu'il figure sur vos documents." },
      { key: "groupId", label: "Lot", type: "ref", ref: "groups" },
      { key: "breed", label: "Race", type: "text" },
      { key: "sex", label: "Sexe", type: "select", options: o(["f", "Femelle"], ["m", "Mâle"], ["inconnu", "Non renseigné"]) },
      { key: "birthDate", label: "Date de naissance", type: "date", advanced: true },
      { key: "origin", label: "Origine", type: "text", advanced: true },
      { key: "status", label: "Statut", type: "select", options: o(["present", "Présent"], ["sorti", "Sorti"], ["mort", "Mort"]) },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  livestockEvents: {
    label: "Événements d'élevage", singular: "événement", category: "elevage",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "type", label: "Type", type: "select", required: true, options: o(["entree", "Entrée"], ["sortie", "Sortie"], ["mouvement", "Mouvement"], ["naissance", "Naissance"], ["reproduction", "Reproduction"], ["alimentation", "Alimentation"], ["sante", "Suivi sanitaire / vétérinaire"], ["production", "Production"], ["bien_etre", "Bien-être"], ["observation", "Observation"]) },
      { key: "groupId", label: "Lot", type: "ref", ref: "groups" },
      { key: "animalId", label: "Animal", type: "ref", ref: "animals", advanced: true },
      { key: "count", label: "Nombre d'animaux", type: "number", min: 0, showIf: (d) => ["entree", "sortie", "naissance", "mouvement"].includes(String(d.type)) },
      { key: "value", label: "Valeur", type: "number", showIf: (d) => ["production", "alimentation"].includes(String(d.type)) },
      { key: "unit", label: "Unité", type: "select", options: o(["l", "L"], ["kg", "kg"], ["oeufs", "œufs"], ["unite", "unités"]), showIf: (d) => ["production", "alimentation"].includes(String(d.type)) },
      { key: "notes", label: "Notes", type: "textarea", help: "Le suivi ne remplace pas le diagnostic d'un vétérinaire." },
      { key: "documentId", label: "Document (compte rendu…)", type: "ref", ref: "documents", advanced: true },
    ],
  },
  equipment: {
    label: "Matériel", singular: "matériel", category: "materiel",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "category", label: "Catégorie", type: "select", required: true, options: o(["tracteur", "Tracteur"], ["moissonneuse", "Moissonneuse"], ["semoir", "Semoir"], ["sol", "Travail du sol"], ["pulverisateur", "Pulvérisateur"], ["remorque", "Remorque"], ["recolte", "Matériel de récolte"], ["elevage", "Matériel d'élevage"], ["irrigation", "Irrigation"], ["manutention", "Manutention"], ["drone", "Drone"], ["capteur", "Capteur"], ["robot", "Robot"], ["divers", "Divers"]) },
      { key: "brand", label: "Marque", type: "text", advanced: true },
      { key: "model", label: "Modèle", type: "text", advanced: true },
      { key: "year", label: "Année", type: "number", min: 1900, max: 2100, advanced: true },
      { key: "internalNo", label: "N° interne", type: "text", advanced: true },
      { key: "state", label: "État", type: "select", options: o(["bon", "Bon"], ["a_surveiller", "À surveiller"], ["en_panne", "En panne"], ["hors_service", "Hors service"]) },
      { key: "hours", label: "Compteur", type: "number", unit: "h", min: 0, advanced: true },
      { key: "siteId", label: "Localisation", type: "ref", ref: "sites", advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  maintenance: {
    label: "Entretiens et réparations", singular: "entretien", category: "materiel",
    fields: [
      { key: "equipmentId", label: "Matériel", type: "ref", ref: "equipment", required: true },
      { key: "date", label: "Date", type: "date", required: true },
      { key: "kind", label: "Type", type: "select", required: true, options: o(["entretien", "Entretien préventif"], ["panne", "Panne"], ["reparation", "Réparation"], ["controle", "Contrôle"]) },
      { key: "cost", label: "Coût", type: "number", unit: "€", min: 0 },
      { key: "nextDue", label: "Prochaine échéance", type: "date", help: "Crée un rappel sur le tableau de bord." },
      { key: "notes", label: "Détails", type: "textarea" },
      { key: "documentId", label: "Facture", type: "ref", ref: "documents", advanced: true },
    ],
  },
  inventory: {
    label: "Articles en stock", singular: "article", category: "stocks",
    fields: [
      { key: "name", label: "Produit", type: "text", required: true },
      { key: "category", label: "Catégorie", type: "select", required: true, options: o(["semence", "Semences"], ["recolte", "Récoltes"], ["fourrage", "Fourrages"], ["engrais", "Engrais / amendements"], ["phyto", "Produits phytopharmaceutiques"], ["veterinaire", "Produits vétérinaires"], ["aliment", "Aliments"], ["piece", "Pièces détachées"], ["carburant", "Carburants"], ["fourniture", "Fournitures"], ["autre", "Autre"]) },
      { key: "unit", label: "Unité", type: "select", required: true, options: UNITS },
      { key: "minQty", label: "Seuil de stock faible", type: "number", min: 0 },
      { key: "location", label: "Emplacement", type: "text", advanced: true },
      { key: "lot", label: "N° de lot", type: "text", advanced: true },
      { key: "supplier", label: "Fournisseur", type: "text", advanced: true },
      { key: "expiry", label: "Date limite", type: "date", advanced: true },
      { key: "amm", label: "N° d'AMM", type: "text", advanced: true, showIf: (d) => d.category === "phyto", help: "Saisi par vous depuis l'étiquette ; AgriTerre ne vérifie pas l'autorisation." },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  movements: {
    label: "Mouvements de stock", singular: "mouvement", category: "stocks",
    fields: [
      { key: "itemId", label: "Article", type: "ref", ref: "inventory", required: true },
      { key: "date", label: "Date", type: "date", required: true },
      { key: "kind", label: "Type", type: "select", required: true, options: o(["entree", "Entrée"], ["sortie", "Sortie"], ["inventaire", "Inventaire (quantité comptée)"]) },
      { key: "quantity", label: "Quantité", type: "number", required: true, min: 0 },
      { key: "unitCost", label: "Prix unitaire", type: "number", unit: "€", min: 0, advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  expenses: {
    label: "Dépenses", singular: "dépense", category: "economie",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "category", label: "Catégorie", type: "select", required: true, options: o(["semences", "Semences"], ["engrais", "Engrais"], ["produits", "Produits et fournitures"], ["carburant", "Carburant"], ["electricite", "Électricité"], ["eau", "Eau"], ["entretien", "Entretien"], ["reparation", "Réparations"], ["materiel", "Matériel"], ["main_oeuvre", "Main-d'œuvre"], ["prestations", "Prestations"], ["fermage", "Fermage"], ["assurance", "Assurances"], ["aliments", "Aliments du bétail"], ["veterinaire", "Frais vétérinaires"], ["autre", "Autres charges"]) },
      { key: "amount", label: "Montant HT", type: "number", unit: "€", required: true, min: 0 },
      { key: "nature", label: "Nature", type: "select", required: true, options: NATURE_MONTANT },
      { key: "campaignId", label: "Campagne", type: "ref", ref: "campaigns" },
      { key: "cropId", label: "Culture", type: "ref", ref: "crops", advanced: true },
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots", advanced: true },
      { key: "groupId", label: "Lot d'animaux", type: "ref", ref: "groups", advanced: true },
      { key: "equipmentId", label: "Matériel", type: "ref", ref: "equipment", advanced: true },
      { key: "supplier", label: "Fournisseur", type: "text", advanced: true },
      { key: "documentId", label: "Facture", type: "ref", ref: "documents", advanced: true },
      { key: "notes", label: "Libellé", type: "text" },
    ],
  },
  revenues: {
    label: "Recettes", singular: "recette", category: "economie",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "category", label: "Catégorie", type: "select", required: true, options: o(["recolte", "Vente de récoltes"], ["animal", "Vente de productions animales"], ["directe", "Vente directe"], ["prestations", "Prestations"], ["aides", "Aides enregistrées"], ["autre", "Autres recettes"]) },
      { key: "amount", label: "Montant HT", type: "number", unit: "€", required: true, min: 0 },
      { key: "nature", label: "Nature", type: "select", required: true, options: NATURE_MONTANT },
      { key: "campaignId", label: "Campagne", type: "ref", ref: "campaigns" },
      { key: "cropId", label: "Culture", type: "ref", ref: "crops", advanced: true },
      { key: "groupId", label: "Lot d'animaux", type: "ref", ref: "groups", advanced: true },
      { key: "documentId", label: "Justificatif", type: "ref", ref: "documents", advanced: true },
      { key: "notes", label: "Libellé", type: "text" },
    ],
  },
  documents: {
    label: "Documents", singular: "document", category: "documents",
    fields: [
      { key: "title", label: "Titre", type: "text", required: true },
      { key: "category", label: "Catégorie", type: "select", required: true, options: o(["facture", "Facture"], ["devis", "Devis"], ["contrat", "Contrat"], ["analyse_sol", "Analyse de sol"], ["parcelle", "Document de parcelle"], ["elevage", "Document d'élevage"], ["certification", "Certification"], ["materiel", "Document de matériel"], ["administratif", "Administratif"], ["subvention", "Subvention / aide"], ["technique", "Technique"], ["rapport", "Rapport"], ["photo", "Photo"], ["autre", "Autre"]) },
      { key: "files", label: "Fichier", type: "files" },
      { key: "date", label: "Date du document", type: "date" },
      { key: "expiresOn", label: "Échéance / renouvellement", type: "date", help: "Crée un rappel." },
      { key: "tags", label: "Mots-clés", type: "tags" },
      { key: "plotId", label: "Parcelle liée", type: "ref", ref: "plots", advanced: true },
      { key: "equipmentId", label: "Matériel lié", type: "ref", ref: "equipment", advanced: true },
      { key: "groupId", label: "Lot lié", type: "ref", ref: "groups", advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  tasks: {
    label: "Tâches", singular: "tâche", category: "calendrier",
    fields: [
      { key: "title", label: "Tâche", type: "text", required: true },
      { key: "date", label: "Date prévue", type: "date", required: true },
      { key: "status", label: "Statut", type: "select", required: true, options: o(["a_faire", "À faire"], ["en_cours", "En cours"], ["faite", "Faite"], ["annulee", "Annulée"]) },
      { key: "priority", label: "Priorité", type: "select", options: o(["basse", "Basse"], ["normale", "Normale"], ["haute", "Haute"]) },
      { key: "category", label: "Type", type: "select", options: o(["culture", "Culture"], ["intervention", "Intervention"], ["elevage", "Élevage"], ["maintenance", "Maintenance"], ["livraison", "Livraison"], ["rendez_vous", "Rendez-vous"], ["reunion", "Réunion"], ["controle", "Contrôle"], ["administratif", "Échéance administrative"], ["autre", "Autre"]) },
      { key: "assignee", label: "Responsable", type: "ref", ref: "members" },
      { key: "doneDate", label: "Date réalisée", type: "date", showIf: (d) => d.status === "faite" },
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots", advanced: true },
      { key: "groupId", label: "Lot", type: "ref", ref: "groups", advanced: true },
      { key: "equipmentId", label: "Matériel", type: "ref", ref: "equipment", advanced: true },
      { key: "recurrence", label: "Répétition", type: "select", advanced: true, options: o(["aucune", "Aucune"], ["hebdo", "Chaque semaine"], ["mensuelle", "Chaque mois"], ["annuelle", "Chaque année"]) },
      { key: "notes", label: "Commentaire", type: "textarea", advanced: true },
    ],
  },
  installations: {
    label: "Installations d'irrigation", singular: "installation", category: "eau",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "kind", label: "Type", type: "select", required: true, options: o(["forage", "Forage / puits"], ["retenue", "Retenue"], ["reseau", "Réseau collectif"], ["pompe", "Pompe"], ["pivot", "Pivot / rampe"], ["enrouleur", "Enrouleur"], ["goutte", "Goutte-à-goutte"], ["aspersion", "Aspersion"], ["autre", "Autre"]) },
      { key: "meter", label: "Compteur", type: "text", advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  irrigation: {
    label: "Irrigations", singular: "irrigation", category: "eau",
    fields: [
      { key: "date", label: "Date", type: "date", required: true },
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots" },
      { key: "installationId", label: "Installation", type: "ref", ref: "installations" },
      { key: "volumeM3", label: "Volume", type: "number", unit: "m³", min: 0 },
      { key: "depthMm", label: "Lame d'eau", type: "number", unit: "mm", min: 0, help: "Indiquez le volume ou la lame : l'autre est calculé avec la surface." },
      { key: "meterStart", label: "Index compteur début", type: "number", min: 0, advanced: true },
      { key: "meterEnd", label: "Index compteur fin", type: "number", min: 0, advanced: true },
      { key: "origin", label: "Origine de l'eau", type: "text", advanced: true },
      { key: "notes", label: "Notes", type: "textarea", advanced: true },
    ],
  },
  rotations: {
    label: "Scénarios de rotation", singular: "scénario", category: "cultures",
    fields: [
      { key: "name", label: "Nom du scénario", type: "text", required: true },
      { key: "plotId", label: "Parcelle", type: "ref", ref: "plots" },
      { key: "sequence", label: "Successions (une culture par année, séparées par des virgules)", type: "tags", required: true },
      { key: "notes", label: "Notes", type: "textarea" },
    ],
  },
  simulations: {
    label: "Simulations enregistrées", singular: "simulation", category: "economie",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true },
      { key: "kind", label: "Type", type: "select", required: true, options: o(["rotation", "Comparaison de rotations"], ["investissement", "Investissement matériel"], ["irrigation", "Scénario d'irrigation"], ["semis", "Dose de semis"], ["fertilisation", "Fertilisation"], ["fourrage", "Production fourragère"], ["stockage", "Besoin de stockage"], ["autre", "Autre"]) },
      { key: "date", label: "Date", type: "date", required: true },
      { key: "summary", label: "Paramètres et résultat", type: "textarea", required: true, help: "Une simulation n'est jamais une garantie de résultat." },
    ],
  },
} as const satisfies Record<CollectionId, { label: string; singular: string; category: Category; fields: readonly Field[] }>;

export const COLLECTION_IDS: CollectionId[] = [...COLLECTION_KEYS];

export function collection(id: CollectionId) {
  return COLLECTIONS[id] as { label: string; singular: string; category: Category; fields: readonly Field[] };
}

/** Champs techniques communs à tous les enregistrements (provenance et traçabilité). */
export const ORIGINS = ["saisie", "import", "demo", "modele", "duplication", "fusion", "restauration", "automatique"] as const;
export type Origin = (typeof ORIGINS)[number];

export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  author: string;
  origin: Origin;
  rev: number;
  deletedAt?: string;
  [key: string]: unknown;
}

function fieldSchema(f: Field): z.ZodType {
  let s: z.ZodType;
  switch (f.type) {
    case "number": {
      let n = z.number().finite();
      if (f.min !== undefined) n = n.min(f.min, `${f.label} : minimum ${f.min}`);
      if (f.max !== undefined) n = n.max(f.max, `${f.label} : maximum ${f.max}`);
      s = n;
      break;
    }
    case "bool": s = z.boolean(); break;
    case "date": s = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, `${f.label} : date invalide`); break;
    case "time": s = z.string().regex(/^\d{2}:\d{2}$/, `${f.label} : heure invalide`); break;
    case "select": s = z.enum(f.options!.map(([v]) => v) as [string, ...string[]], { error: (iss) => (iss.input === undefined ? `${f.label} : obligatoire` : `${f.label} : valeur non prévue`) }); break;
    case "tags": s = z.array(z.string().trim().min(1).max(80)).max(60); break;
    case "files": s = z.array(z.string().max(80)).max(20); break;
    case "ref": s = z.string().min(1).max(80); break;
    case "geometry": {
      const pt = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);
      s = z.array(z.array(pt).min(3).max(5000)).min(1).max(50);
      break;
    }
    default: s = z.string().trim().max(f.type === "textarea" ? 5000 : 200);
  }
  if (f.required) {
    return f.type === "text" || f.type === "textarea" ? (s as z.ZodString).min(1, `${f.label} : obligatoire`) : s;
  }
  return s.optional();
}

const schemaCache = new Map<CollectionId, z.ZodObject>();
/** Schéma de validation des champs métier d'une collection (les champs inconnus sont refusés). */
export function schemaFor(id: CollectionId): z.ZodObject {
  let s = schemaCache.get(id);
  if (!s) {
    const shape: Record<string, z.ZodType> = {};
    for (const f of collection(id).fields) shape[f.key] = fieldSchema(f);
    s = z.object(shape).strict();
    schemaCache.set(id, s);
  }
  return s;
}

/** Nettoie un brouillon de formulaire : chaînes vides et champs masqués retirés, nombres convertis. */
export function cleanDraft(id: CollectionId, draft: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const f of collection(id).fields) {
    if (f.showIf && !f.showIf(draft)) continue;
    let v = draft[f.key];
    if (v === undefined || v === null || v === "") continue;
    if (f.type === "number" && typeof v === "string") {
      const n = Number(v.replace(",", "."));
      v = Number.isFinite(n) ? n : v;
    }
    if (f.type === "tags" && typeof v === "string") v = v.split(",").map((t) => t.trim()).filter(Boolean);
    if (Array.isArray(v) && v.length === 0) continue;
    out[f.key] = v;
  }
  return out;
}

/** Libellé lisible d'un enregistrement (pour les listes et références). */
export function recordLabel(id: CollectionId, r: Record<string, unknown> | undefined): string {
  if (!r) return "—";
  const pick = (k: string) => (typeof r[k] === "string" && r[k] ? String(r[k]) : "");
  const opt = (key: string) => {
    const f = collection(id).fields.find((x) => x.key === key);
    const v = r[key];
    return f?.options?.find(([k]) => k === v)?.[1] ?? (v ? String(v) : "");
  };
  switch (id) {
    case "crops": return [pick("species"), pick("variety")].filter(Boolean).join(" — ");
    case "activities": return `${pick("date")} · ${opt("type")}${pick("product") ? ` · ${pick("product")}` : ""}`;
    case "observations": return `${pick("date")} · ${opt("category")}`;
    case "soilAnalyses": return `Analyse du ${pick("sampledOn")}`;
    case "harvests": return `${pick("date")} · ${r.quantity ?? "?"} ${opt("unit")}`;
    case "animals": return pick("identifier");
    case "livestockEvents": return `${pick("date")} · ${opt("type")}`;
    case "maintenance": return `${pick("date")} · ${opt("kind")}`;
    case "movements": return `${pick("date")} · ${opt("kind")} ${r.quantity ?? ""}`;
    case "expenses": case "revenues": return `${pick("date")} · ${opt("category")} · ${r.amount ?? "?"} €`;
    case "irrigation": return `${pick("date")} · ${r.volumeM3 ?? r.depthMm ?? "?"} ${r.volumeM3 !== undefined ? "m³" : "mm"}`;
    default: return pick("name") || pick("title") || pick("identifier") || r.id?.toString() || "—";
  }
}

export function optionLabel(id: CollectionId, key: string, value: unknown): string {
  const f = collection(id).fields.find((x) => x.key === key);
  return f?.options?.find(([k]) => k === value)?.[1] ?? (value === undefined ? "" : String(value));
}
