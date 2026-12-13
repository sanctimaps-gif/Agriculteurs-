/** Pays et agrégats proposés dans les comparateurs (codes ISO3 / codes d'agrégats de la Banque mondiale). */
export const COUNTRY_OPTIONS: { iso3: string; name: string }[] = [
  { iso3: "WLD", name: "Monde" },
  { iso3: "EUU", name: "Union européenne" },
  { iso3: "HIC", name: "Pays à revenu élevé" },
  { iso3: "LIC", name: "Pays à faible revenu" },
  { iso3: "SSF", name: "Afrique subsaharienne" },
  { iso3: "LCN", name: "Amérique latine et Caraïbes" },
  { iso3: "EAS", name: "Asie de l'Est et Pacifique" },
  { iso3: "SAS", name: "Asie du Sud" },
  { iso3: "MEA", name: "Moyen-Orient et Afrique du Nord" },
  ...[
    ["AUT", "Autriche"], ["BEL", "Belgique"], ["BGR", "Bulgarie"], ["HRV", "Croatie"], ["CYP", "Chypre"], ["CZE", "Tchéquie"],
    ["DNK", "Danemark"], ["EST", "Estonie"], ["FIN", "Finlande"], ["FRA", "France"], ["DEU", "Allemagne"], ["GRC", "Grèce"],
    ["HUN", "Hongrie"], ["IRL", "Irlande"], ["ITA", "Italie"], ["LVA", "Lettonie"], ["LTU", "Lituanie"], ["LUX", "Luxembourg"],
    ["MLT", "Malte"], ["NLD", "Pays-Bas"], ["POL", "Pologne"], ["PRT", "Portugal"], ["ROU", "Roumanie"], ["SVK", "Slovaquie"],
    ["SVN", "Slovénie"], ["ESP", "Espagne"], ["SWE", "Suède"], ["GBR", "Royaume-Uni"], ["CHE", "Suisse"], ["NOR", "Norvège"],
    ["UKR", "Ukraine"], ["RUS", "Russie"], ["TUR", "Turquie"], ["USA", "États-Unis"], ["CAN", "Canada"], ["MEX", "Mexique"],
    ["BRA", "Brésil"], ["ARG", "Argentine"], ["CHL", "Chili"], ["COL", "Colombie"], ["PER", "Pérou"], ["CHN", "Chine"],
    ["IND", "Inde"], ["JPN", "Japon"], ["KOR", "Corée du Sud"], ["IDN", "Indonésie"], ["VNM", "Viêt Nam"], ["THA", "Thaïlande"],
    ["PAK", "Pakistan"], ["BGD", "Bangladesh"], ["PHL", "Philippines"], ["AUS", "Australie"], ["NZL", "Nouvelle-Zélande"],
    ["NGA", "Nigeria"], ["ZAF", "Afrique du Sud"], ["KEN", "Kenya"], ["ETH", "Éthiopie"], ["EGY", "Égypte"], ["MAR", "Maroc"],
    ["DZA", "Algérie"], ["TUN", "Tunisie"], ["SEN", "Sénégal"], ["CIV", "Côte d'Ivoire"], ["GHA", "Ghana"], ["MLI", "Mali"],
    ["BFA", "Burkina Faso"], ["MDG", "Madagascar"],
  ]
    .map(([iso3, name]) => ({ iso3, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "fr")),
];
