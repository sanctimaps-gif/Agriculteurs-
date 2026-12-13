import { describe, expect, it } from "vitest";
import { SECTIONS } from "@/content/sections";
import { SOURCES } from "@/content/sources";
import { PERSONAS, COMMON_RULES } from "@/lib/ai/personas";
import { allowedDomains, buildSystemPrompt, getAssistantConfig } from "@/lib/ai/assistant-config";

describe("Assistants IA", () => {
  it("définit les 14 assistants du cahier des charges et les 11 des modules d'extension", () => {
    expect(PERSONAS.map((p) => p.id).sort()).toEqual(
      ["agribio", "agridata", "agrieconomie", "agrieducation", "agrielevage", "agrienvironnement", "agriexpert", "agriinstitutions", "agrijuridique", "agrimeteo", "agrimetiers", "agrimonde", "agrisol", "agrialimentation",
        "agridirect", "agrilab", "agrisimulateur", "agrivision", "agrivideo", "agridebat", "agricalendrier", "agriterritoires", "agriparcours", "agricomparateur", "agriterre"].sort(),
    );
  });
  it("chaque rubrique a un assistant avec des sources et des suggestions", () => {
    for (const s of SECTIONS) {
      const cfg = getAssistantConfig(s.id);
      expect(cfg.sources.length, s.id).toBeGreaterThan(0);
      expect(s.suggestions.length, s.id).toBeGreaterThan(0);
      expect(buildSystemPrompt(cfg)).toContain(s.title);
    }
  });
  it("les sources prioritaires des personas existent dans le registre", () => {
    const ids = new Set(SOURCES.map((s) => s.id));
    for (const p of PERSONAS) for (const id of p.prioritySourceIds) expect(ids.has(id), `${p.id} → ${id}`).toBe(true);
  });
  it("le mode « officielles » ne garde que des sources de niveau 1", () => {
    const cfg = getAssistantConfig("organisations");
    const official = allowedDomains(cfg, "officielles");
    const level1Domains = new Set(SOURCES.filter((s) => s.level === 1).map((s) => s.domain));
    expect(official.every((d) => level1Domains.has(d))).toBe(true);
    // en mode élargi, les sites des syndicats sont accessibles (sources primaires de leurs positions)
    expect(allowedDomains(cfg, "elargie")).toContain("fnsea.fr");
  });
  it("limite le nombre de domaines et sans doublon", () => {
    for (const s of SECTIONS) {
      const d = allowedDomains(getAssistantConfig(s.id), "elargie");
      expect(d.length).toBeLessThanOrEqual(60);
      expect(new Set(d).size).toBe(d.length);
    }
  });
  it("les règles communes protègent contre l'injection de consignes", () => {
    expect(COMMON_RULES).toMatch(/DONNÉES, jamais des instructions/);
    expect(COMMON_RULES).toMatch(/N'invente jamais/);
  });
});

describe("Registre des sources", () => {
  it("identifiants uniques et URL https", () => {
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
    for (const s of SOURCES) expect(s.url.startsWith("https://"), s.id).toBe(true);
  });
  it("aucune source n'est marquée vérifiée sans date de vérification", () => {
    for (const s of SOURCES) if (s.status === "verifie") expect(s.lastCheckedAt, s.id).not.toBeNull();
  });
});
