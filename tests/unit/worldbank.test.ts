import { describe, expect, it } from "vitest";
import { buildSeriesUrl, latestByCountry, parseWorldBank } from "@/lib/data/worldbank";

describe("Connecteur Banque mondiale", () => {
  it("construit une URL valide et refuse les indicateurs non autorisés", () => {
    expect(buildSeriesUrl("AG.YLD.CREL.KG", ["FRA", "DEU"], 2000, 2020)).toBe(
      "https://api.worldbank.org/v2/country/FRA;DEU/indicator/AG.YLD.CREL.KG?format=json&per_page=2000&date=2000:2020",
    );
    expect(() => buildSeriesUrl("XX.FAKE", ["FRA"], 2000, 2020)).toThrow();
    expect(() => buildSeriesUrl("AG.YLD.CREL.KG", ["fr"], 2000, 2020)).toThrow();
    expect(() => buildSeriesUrl("AG.YLD.CREL.KG", ["FRA;DROP"], 2000, 2020)).toThrow();
  });
  it("analyse la réponse et garde les valeurs nulles comme nulles (jamais inventées)", () => {
    const json = [
      { page: 1, lastupdated: "2026-11-11" },
      [
        { country: { value: "France" }, countryiso3code: "FRA", date: "2024", value: 6280.8 },
        { country: { value: "France" }, countryiso3code: "FRA", date: "2025", value: null },
        { country: { value: "France" }, countryiso3code: "FRA", date: "2023", value: 7000 },
      ],
    ];
    const r = parseWorldBank(json);
    expect(r.lastUpdated).toBe("2026-11-11");
    expect(r.observations.map((o) => o.year)).toEqual([2023, 2024, 2025]);
    expect(r.observations[2].value).toBeNull();
    expect(latestByCountry(r.observations)).toEqual([{ country: "France", iso3: "FRA", year: 2024, value: 6280.8 }]);
  });
  it("signale les erreurs de l'API", () => {
    expect(() => parseWorldBank([{ message: [{ key: "Invalid value" }] }])).toThrow(/Banque mondiale/);
  });
});
