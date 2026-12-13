import { describe, expect, it } from "vitest";
import { WB_INDICATORS } from "@/lib/data/worldbank";
import { indicatorFromSlug, indicatorSlug, parseIndicatorMeta, toCsv } from "@/lib/observatory/indicators";

describe("observatoire", () => {
  it("slugs réversibles et uniques", () => {
    const slugs = WB_INDICATORS.map((i) => indicatorSlug(i.code));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const i of WB_INDICATORS) expect(indicatorFromSlug(indicatorSlug(i.code))?.code).toBe(i.code);
    expect(indicatorFromSlug("inconnu")).toBeUndefined();
  });
  it("lit les métadonnées de l'API", () => {
    const m = parseIndicatorMeta([{ page: 1 }, [{ name: "Cereal yield", sourceNote: "Def", sourceOrganization: "FAO", source: { value: "WDI" }, topics: [{ value: "Agriculture" }] }]]);
    expect(m).toEqual({ name: "Cereal yield", sourceNote: "Def", sourceOrganization: "FAO", source: "WDI", topics: ["Agriculture"] });
    expect(parseIndicatorMeta([{ message: "x" }])).toBeNull();
  });
  it("le CSV contient source, licence et omet les valeurs nulles", () => {
    const csv = toCsv(WB_INDICATORS[0], [{ country: "France", iso3: "FRA", year: 2020, value: 52.1 }, { country: "France", iso3: "FRA", year: 2021, value: null }], { lastUpdated: "2026-12-01", fetchedAt: "2026-12-13" });
    expect(csv).toContain("# Licence : CC BY 4.0");
    expect(csv).toContain('"France";"FRA";"2020";"52.1"');
    expect(csv).not.toContain("2021");
  });
});
