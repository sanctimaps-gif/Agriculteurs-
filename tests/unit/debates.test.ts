import { describe, expect, it } from "vitest";
import { DEBATE_SECTIONS, DOSSIERS, POSITIONS, PositionsFile } from "@/lib/debates/dossiers";

const p = { id: "pos-test", dossier: "ogm-ngt", organisation: "Organisation", typeActeur: "ong", date: "2025-01-01", documentTitre: "Communiqué", documentUrl: "https://exemple.org/c", resume: "Résumé fidèle d'au moins vingt caractères.", verifieLe: "2026-12-13" };

describe("débats", () => {
  it("18 parties, dossiers sourcés et sans position inventée", () => {
    expect(DEBATE_SECTIONS).toHaveLength(18);
    for (const d of DOSSIERS) {
      expect(d.bibliography.length).toBeGreaterThan(0);
      for (const k of Object.keys(d.sections)) expect(DEBATE_SECTIONS.some(([s]) => s === k)).toBe(true);
      expect(Object.keys(d.sections).some((k) => k.startsWith("pos-"))).toBe(false);
    }
    expect(Array.isArray(POSITIONS)).toBe(true);
  });
  it("refuse une position sans document https, avec dossier ou réponse inconnus", () => {
    expect(PositionsFile.safeParse({ positions: [p] }).success).toBe(true);
    expect(PositionsFile.safeParse({ positions: [{ ...p, documentUrl: "" }] }).success).toBe(false);
    expect(PositionsFile.safeParse({ positions: [{ ...p, documentUrl: "http://exemple.org" }] }).success).toBe(false);
    expect(PositionsFile.safeParse({ positions: [{ ...p, dossier: "inconnu" }] }).success).toBe(false);
    expect(PositionsFile.safeParse({ positions: [{ ...p, reponses: ["absente"] }] }).success).toBe(false);
  });
});
