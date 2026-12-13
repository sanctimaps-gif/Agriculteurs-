import { describe, expect, it } from "vitest";
import * as c from "@/lib/calc";

describe("calculs agronomiques", () => {
  it("conversions", () => {
    expect(c.convert("surface", 1, "ha", "m2")).toBe(10_000);
    expect(c.convert("masse", 75, "q", "t")).toBe(7.5);
    expect(c.convert("volume", 3, "m3", "hL")).toBe(30);
  });
  it("lacet en coordonnées planes", () => {
    expect(c.shoelace([[0, 0], [100, 0], [100, 100], [0, 100]])).toBe(10_000);
  });
  it("surface GPS d'un carré d'environ 100 m", () => {
    // 0.0009° de latitude ≈ 100 m ; en longitude à 45° il faut 0.0009/cos(45°)
    const dLat = 100 / 111_195;
    const dLon = dLat / Math.cos((45 * Math.PI) / 180);
    const a = c.polygonAreaM2([[45, 2], [45, 2 + dLon], [45 + dLat, 2 + dLon], [45 + dLat, 2]]);
    expect(a).toBeGreaterThan(9_950);
    expect(a).toBeLessThan(10_050);
  });
  it("volumes", () => {
    expect(c.boxVolumeL(2, 1, 1)).toBe(2000);
    expect(c.cylinderVolumeL(2, 1)).toBeCloseTo(3141.59, 1);
  });
  it("rendement", () => {
    expect(c.yieldQHa(80, 10)).toBe(80);
    expect(() => c.yieldQHa(1, 0)).toThrow();
  });
  it("dose de semis", () => {
    // 250 grains/m², PMG 45 g, levée 90 % → 125 kg/ha
    expect(c.seedRateKgHa(250, 45, 0.9)).toBeCloseTo(125, 5);
    expect(() => c.seedRateKgHa(250, 45, 0)).toThrow();
  });
  it("ETc et irrigation", () => {
    expect(c.etc(1.15, 6)).toBeCloseTo(6.9);
    expect(c.irrigationNeedMm(30, 10, 0.8)).toBe(25);
    expect(c.irrigationNeedMm(5, 10)).toBe(0);
    expect(c.mmToM3PerHa(25)).toBe(250);
  });
  it("marge brute et scénarios", () => {
    const base = { yieldQHa: 70, pricePerT: 200, aidPerHa: 100, opCostsPerHa: 600 };
    expect(c.grossMargin(base)).toEqual({ productPerHa: 1500, marginPerHa: 900 });
    const s = c.marginScenarios(base, [-0.1, 0]);
    expect(s[0].prix).toBeCloseTo(760);
    expect(s[1].rendement).toBe(900);
  });
  it("bouillie et unités fertilisantes", () => {
    expect(c.sprayMix(1.5, 150, 4)).toEqual({ produitL: 6, bouillieL: 600 });
    expect(c.nutrientSupplyKgHa(200, 27)).toBe(54);
  });
});
