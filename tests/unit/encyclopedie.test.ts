import { describe, expect, it } from "vitest";
import { ALL_CROPS, CROPS } from "@/content/encyclopedie/cultures";
import { ELEVAGE } from "@/content/encyclopedie/elevage";
import { MATERIEL } from "@/content/encyclopedie/materiel";
import { CROP_FIELDS, YIELD_NOTE } from "@/content/encyclopedie/schema";
import { searchPassages } from "@/lib/search/corpus";

describe("encyclopédie", () => {
  it("slugs uniques", () => {
    for (const list of [ALL_CROPS, ELEVAGE, MATERIEL]) {
      const slugs = list.map((x) => x.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("chaque fiche publiée a des sources et toutes ses rubriques", () => {
    for (const c of CROPS) {
      expect(c.sources.length).toBeGreaterThan(0);
      for (const f of CROP_FIELDS) expect(c.fields[f.key], `${c.slug}.${f.key}`).toBeTruthy();
    }
    for (const f of [...ELEVAGE, ...MATERIEL]) expect(f.sources.length).toBeGreaterThan(0);
  });

  it("aucun rendement chiffré non sourcé (t/ha, q/ha)", () => {
    for (const c of CROPS) {
      expect(c.fields.rendements).toContain(YIELD_NOTE);
      const all = Object.values(c.fields).join(" ");
      expect(all, c.slug).not.toMatch(/\d+\s?(t|q|qx|quintaux)\s?\/\s?ha/i);
    }
  });

  it("les fiches sont trouvées par l'outil documentaire de la rubrique", () => {
    const hits = searchPassages("septoriose blé tendre", { sections: ["cultures"] });
    expect(hits.slice(0, 3).map((h) => h.url)).toContain("/encyclopedie/cultures/ble-tendre");
    expect(hits.every((h) => h.sections.includes("cultures"))).toBe(true);
    const v = searchPassages("varroa ruche", { sections: ["elevage"] });
    expect(v[0]?.url).toBe("/encyclopedie/elevage/abeilles");
  });
});
