import { describe, expect, it } from "vitest";
import { PERSONAS } from "@/lib/ai/personas";
import { SECTIONS } from "@/content/sections";
import { getSource } from "@/content/sources";
import { COLLECTIONS } from "@/lib/knowledge";
import { sourcesForSection } from "@/lib/ai/assistant-config";

describe("cohérence des assistants et des rubriques", () => {
  it("chaque source prioritaire d'un assistant existe dans le registre", () => {
    for (const p of PERSONAS) for (const id of p.prioritySourceIds) expect(getSource(id), `${p.id} → ${id}`).toBeDefined();
  });
  it("chaque rubrique a un assistant existant, des sources autorisées et des suggestions", () => {
    for (const s of SECTIONS) {
      expect(PERSONAS.some((p) => p.id === s.persona), s.id).toBe(true);
      expect(sourcesForSection(s).length, s.id).toBeGreaterThan(0);
      expect(s.suggestions.length, s.id).toBeGreaterThan(0);
      for (const r of s.related ?? []) expect(SECTIONS.some((x) => x.id === r), `${s.id} → ${r}`).toBe(true);
      for (const id of s.extraSourceIds ?? []) expect(getSource(id), `${s.id} → ${id}`).toBeDefined();
    }
  });
  it("identifiants et chemins uniques", () => {
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(SECTIONS.length);
    expect(new Set(SECTIONS.map((s) => s.path)).size).toBe(SECTIONS.length);
    expect(new Set(PERSONAS.map((p) => p.id)).size).toBe(PERSONAS.length);
  });
  it("chaque assistant a une collection documentaire déclarée", () => {
    for (const p of PERSONAS) expect(COLLECTIONS.some((c) => c.id === p.id), p.id).toBe(true);
  });
});
