import { describe, expect, it } from "vitest";
import { Bm25Index, chunkText, normalize, tokenize } from "@/lib/search/bm25";
import { searchPassages, getCorpus } from "@/lib/search/corpus";

describe("BM25 français", () => {
  it("normalise les accents et la casse", () => {
    expect(normalize("Écologie Élevage")).toBe("ecologie elevage");
  });
  it("retire les mots vides et racinise", () => {
    expect(tokenize("Les cultures de blé")).toEqual(["cultur", "ble"]);
  });
  it("classe le document le plus pertinent en premier", () => {
    const idx = new Bm25Index<null>();
    idx.add({ id: "a", title: "Le maïs", text: "Le maïs est une céréale d'été irriguée.", meta: null });
    idx.add({ id: "b", title: "Le blé tendre", text: "Le blé tendre est une céréale d'hiver.", meta: null });
    expect(idx.search("blé hiver")[0].doc.id).toBe("b");
    expect(idx.search("rien à voir xyz")).toEqual([]);
  });
  it("découpe les textes en passages", () => {
    const t = Array.from({ length: 10 }, (_, i) => `Paragraphe ${i} ` + "x".repeat(300)).join("\n\n");
    const chunks = chunkText(t, 1000);
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.every((c) => c.length <= 1400)).toBe(true);
  });
});

describe("Corpus AgriTerre", () => {
  it("indexe les rubriques et le registre des sources", () => {
    const docs = getCorpus();
    expect(docs.some((d) => d.kind === "rubrique")).toBe(true);
    expect(docs.some((d) => d.id === "source:agreste")).toBe(true);
    expect(new Set(docs.map((d) => d.id)).size).toBe(docs.length);
  });
  it("restreint la recherche aux rubriques demandées", () => {
    const res = searchPassages("Agreste statistique", { sections: ["chiffres"] });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((p) => p.sections.includes("chiffres"))).toBe(true);
  });
});
