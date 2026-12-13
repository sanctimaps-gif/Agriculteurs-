import { describe, expect, it } from "vitest";
import { PLACES, PlacesFile, publicLocation, toPlace } from "@/lib/places/places";

const base = { id: "ferme-test", nom: "Ferme", type: "exploitation", commune: "Rennes", lat: 48.117266, lon: -1.677793, source: "https://exemple.fr", verifieLe: "2026-12-13" };

describe("territoires", () => {
  it("n'expose jamais la position exacte d'une exploitation privée sans accord", () => {
    const p = toPlace(PlacesFile.parse({ lieux: [{ ...base, exploitationPrivee: true }] }).lieux[0]);
    expect(p.lat).toBe(48.12);
    expect(p.lon).toBe(-1.68);
    expect(p.approximate).toBe(true);
    expect(publicLocation({ lat: 48.117266, lon: -1.677793, exploitationPrivee: true, positionExacte: true }).lat).toBe(48.117266);
  });
  it("exige une source https et une région connue", () => {
    expect(PlacesFile.safeParse({ lieux: [{ ...base, source: "" }] }).success).toBe(false);
    expect(PlacesFile.safeParse({ lieux: [{ ...base, region: "atlantide" }] }).success).toBe(false);
    expect(PlacesFile.safeParse({ lieux: [{ ...base, region: "bretagne" }] }).success).toBe(true);
  });
  it("les lieux publiés ont tous une source", () => {
    expect(PLACES.length).toBeGreaterThan(0);
    for (const p of PLACES) expect(p.source).toBeTruthy();
  });
});
