/**
 * Sièges d'institutions positionnés au centre de leur commune (position approximative,
 * à l'échelle de la ville). Aucune donnée d'exploitation privée n'est cartographiée.
 */
export const INSTITUTION_SITES: { name: string; commune: string; lat: number; lon: number; href: string }[] = [
  { name: "Ministère de l'Agriculture et de la Souveraineté alimentaire", commune: "Paris", lat: 48.857, lon: 2.352, href: "/institutions#agriculture-gouv" },
  { name: "FranceAgriMer", commune: "Montreuil", lat: 48.864, lon: 2.443, href: "/institutions#franceagrimer" },
  { name: "INAO", commune: "Montreuil", lat: 48.861, lon: 2.449, href: "/institutions#inao" },
  { name: "ASP — Agence de services et de paiement", commune: "Limoges", lat: 45.834, lon: 1.261, href: "/institutions#asp" },
  { name: "ANSES", commune: "Maisons-Alfort", lat: 48.806, lon: 2.438, href: "/institutions#anses" },
  { name: "ADEME", commune: "Angers", lat: 47.478, lon: -0.563, href: "/institutions#ademe" },
  { name: "MSA (caisse centrale)", commune: "Bobigny", lat: 48.909, lon: 2.44, href: "/institutions#msa" },
  { name: "EFSA — Autorité européenne de sécurité des aliments", commune: "Parme (Italie)", lat: 44.801, lon: 10.328, href: "/institutions#efsa" },
  { name: "Commission européenne — DG AGRI", commune: "Bruxelles (Belgique)", lat: 50.85, lon: 4.352, href: "/institutions#ec-agri" },
  { name: "Parlement européen", commune: "Strasbourg / Bruxelles", lat: 48.573, lon: 7.752, href: "/institutions#europarl" },
  { name: "FAO", commune: "Rome (Italie)", lat: 41.883, lon: 12.489, href: "/monde#organisations" },
  { name: "OMC", commune: "Genève (Suisse)", lat: 46.204, lon: 6.143, href: "/monde#organisations" },
  { name: "OCDE", commune: "Paris", lat: 48.861, lon: 2.27, href: "/monde#organisations" },
];
