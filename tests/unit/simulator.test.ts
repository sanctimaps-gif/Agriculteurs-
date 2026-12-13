import { describe, expect, it } from "vitest";
import { TEMPLATES, compute, createFarm, missingData, parseImport, straightLineDepreciation } from "@/lib/simulator/farm";

describe("simulateur d'exploitation", () => {
  it("les modèles ne contiennent aucune valeur chiffrée", () => {
    for (const key of Object.keys(TEMPLATES)) {
      const f = createFarm("t", key);
      const nums = [...f.crops.flatMap((c) => [c.areaHa, c.yieldTHa, c.pricePerT, c.opCostPerHa, c.aidPerHa]), ...f.herds.flatMap((h) => [h.heads, h.productPerHead, h.opCostPerHead]), ...f.fixedCosts.map((x) => x.amount)];
      expect(nums.every((n) => n === 0)).toBe(true);
      expect(compute(f).result).toBe(0);
    }
  });

  it("calcule produit brut, marge brute et résultat selon les formules affichées", () => {
    const f = createFarm("Test", "vide");
    f.crops.push({ id: "c1", plot: "P1", crop: "Blé", areaHa: 10, yieldTHa: 7, pricePerT: 200, opCostPerHa: 600, aidPerHa: 100 });
    f.herds.push({ id: "h1", species: "Vaches", heads: 2, productPerHead: 1000, opCostPerHead: 300 });
    f.equipment.push({ id: "e1", name: "Tracteur", purchase: 50000, residual: 10000, years: 8 });
    f.fixedCosts.push({ id: "f1", label: "Fermage", amount: 1500 });
    const r = compute(f);
    expect(r.cropProduct).toBe(14000);
    expect(r.aids).toBe(1000);
    expect(r.grossProduct).toBe(14000 + 1000 + 2000);
    expect(r.opCosts).toBe(6000 + 600);
    expect(r.grossMargin).toBe(17000 - 6600);
    expect(r.depreciation).toBe(5000);
    expect(r.result).toBe(10400 - 5000 - 1500);
    expect(r.perCrop[0].marginPerHa).toBe((14000 + 1000 - 6000) / 10);
  });

  it("applique les variations d'un scénario", () => {
    const f = createFarm("Test", "vide");
    f.crops.push({ id: "c1", plot: "P1", crop: "Blé", areaHa: 10, yieldTHa: 7, pricePerT: 200, opCostPerHa: 600, aidPerHa: 0 });
    const r = compute(f, { priceVar: -10, yieldVar: 0, costVar: 20 });
    expect(r.cropProduct).toBeCloseTo(12600);
    expect(r.opCosts).toBeCloseTo(7200);
  });

  it("amortissement linéaire et données manquantes", () => {
    expect(straightLineDepreciation(10000, 2000, 4)).toBe(2000);
    expect(straightLineDepreciation(1000, 5000, 4)).toBe(0);
    expect(missingData(createFarm("x", "grandes-cultures")).length).toBe(3);
  });

  it("valide les imports", () => {
    const f = createFarm("x", "maraichage");
    expect(parseImport(JSON.stringify({ format: "agriterre-simulateur", version: 1, farms: [f] }))[0].name).toBe("x");
    expect(() => parseImport(JSON.stringify({ farms: [] }))).toThrow(/non reconnu/);
    expect(() => parseImport(JSON.stringify({ format: "agriterre-simulateur", version: 1, farms: [{ ...f, crops: [{ ...f.crops[0], areaHa: -1 }] }] }))).toThrow();
  });
});
