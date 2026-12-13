import { describe, expect, it } from "vitest";
import { growingDegreeDays, lotkaVolterra, reserveUtileMm, saxtonRawls, usdaTexture, waterBalance } from "@/lib/lab/models";
import { archiveUrl, parseArchive, parseManual } from "@/lib/lab/weather-archive";

describe("laboratoire — sols", () => {
  it("classe les textures du triangle USDA", () => {
    expect(usdaTexture(92, 5, 3)).toBe("sable");
    expect(usdaTexture(40, 40, 20)).toBe("loam");
    expect(usdaTexture(10, 85, 5)).toBe("limon");
    expect(usdaTexture(20, 20, 60)).toBe("argile");
    expect(usdaTexture(10, 50, 40)).toBe("argile limoneuse");
    expect(usdaTexture(30, 60, 10)).toBe("loam limoneux");
    expect(() => usdaTexture(50, 50, 50)).toThrow();
  });
  it("Saxton & Rawls : un loam limoneux retient plus d'eau utile qu'un sable", () => {
    const sand = saxtonRawls(90, 5, 1);
    const siltLoam = saxtonRawls(20, 15, 2.5);
    expect(siltLoam.availableWater).toBeGreaterThan(sand.availableWater);
    // Ordres de grandeur publiés : sable ≈ 0,05 m³/m³ ; loam limoneux ≈ 0,2 m³/m³
    expect(sand.availableWater).toBeGreaterThan(0.02);
    expect(sand.availableWater).toBeLessThan(0.1);
    expect(siltLoam.availableWater).toBeGreaterThan(0.15);
    expect(siltLoam.availableWater).toBeLessThan(0.3);
    expect(reserveUtileMm(0.2, 100, 0)).toBeCloseTo(200);
    expect(reserveUtileMm(0.2, 100, 25)).toBeCloseTo(150);
  });
});

describe("laboratoire — plantes, eau, écologie", () => {
  it("cumule les degrés-jours au-dessus de la base", () => {
    expect(growingDegreeDays([10, 20, 2], [0, 10, -4], 5)).toEqual([0, 10, 10]);
    expect(growingDegreeDays([40], [20], 6, 30)).toEqual([19]);
  });
  it("bilan hydrique : drainage quand la réserve déborde, stress quand elle s'épuise", () => {
    const wet = waterBalance([{ p: 50, et0: 2 }], 100, 1, 0.5, 90);
    expect(wet[0].drainage).toBeCloseTo(38);
    expect(wet[0].reserve).toBe(100);
    const dry = waterBalance(Array.from({ length: 30 }, () => ({ p: 0, et0: 5 })), 100, 1, 0.5);
    expect(dry.some((d) => d.stress)).toBe(true);
    expect(dry.at(-1)!.reserve).toBeGreaterThan(0);
    expect(dry.at(-1)!.eta).toBeLessThan(5);
  });
  it("Lotka-Volterra : les populations oscillent et restent positives", () => {
    const r = lotkaVolterra({ prey0: 40, pred0: 9, a: 0.1, b: 0.02, c: 0.01, d: 0.1, days: 200 });
    const prey = r.map((p) => p.prey);
    expect(Math.min(...prey)).toBeGreaterThan(0);
    expect(Math.max(...prey)).toBeGreaterThan(40);
    expect(Math.min(...prey)).toBeLessThan(40);
  });
});

describe("données météo passées", () => {
  it("construit l'URL et lit la réponse en ignorant les jours incomplets", () => {
    expect(archiveUrl(48.853, 2.349, "2025-03-01", "2025-03-02")).toContain("et0_fao_evapotranspiration");
    const s = parseArchive({ daily: { time: ["2025-03-01", "2025-03-02"], temperature_2m_max: [12, null], temperature_2m_min: [3, 4], precipitation_sum: [1.2, 0], et0_fao_evapotranspiration: [1.1, 1.3] } }, "u");
    expect(s.dates).toEqual(["2025-03-01"]);
    expect(() => parseArchive({ error: true, reason: "Daily API request limit exceeded." }, "u")).toThrow(/limit/);
  });
  it("accepte une saisie manuelle et signale les lignes invalides", () => {
    expect(parseManual("date;tmax;tmin;pluie;et0\n2025-04-01;15,5;4;0;2,1").tmax).toEqual([15.5]);
    expect(() => parseManual("2025-04-01;abc;4;0;2")).toThrow(/Ligne 1/);
  });
});
