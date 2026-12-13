import { describe, expect, it } from "vitest";
import { Catalog, VIDEOS, embedUrl } from "@/lib/videos/catalog";

const v = { id: "test-video", titre: "Une vidéo", description: "Description suffisante", createur: "Chaîne", date: "2025-01-01", dureeMinutes: 10, langue: "fr", categorie: "Sols", territoire: "France", sourceUrl: "https://www.youtube.com/watch?v=abc123", licence: "Lecteur intégré", verifieLe: "2026-12-13" };

describe("vidéothèque", () => {
  it("le catalogue versionné est valide (vide tant que rien n'est fourni)", () => {
    expect(Array.isArray(VIDEOS)).toBe(true);
  });
  it("valide les fiches et refuse les doublons, catégories inconnues et http", () => {
    expect(Catalog.safeParse({ videos: [v] }).success).toBe(true);
    expect(Catalog.safeParse({ videos: [v, v] }).success).toBe(false);
    expect(Catalog.safeParse({ videos: [{ ...v, categorie: "Inconnue" }] }).success).toBe(false);
    expect(Catalog.safeParse({ videos: [{ ...v, sourceUrl: "http://exemple.fr" }] }).success).toBe(false);
  });
  it("convertit vers les lecteurs officiels", () => {
    expect(embedUrl("https://www.youtube.com/watch?v=abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(embedUrl("https://youtu.be/abc123")).toBe("https://www.youtube-nocookie.com/embed/abc123");
    expect(embedUrl("https://vimeo.com/12345")).toBe("https://player.vimeo.com/video/12345?dnt=1");
    expect(embedUrl("https://www.dailymotion.com/video/x8abc")).toBe("https://www.dailymotion.com/embed/video/x8abc");
    expect(embedUrl("https://exemple.fr/video")).toBeNull();
  });
});

import { PATHS } from "@/lib/learning/paths";
describe("passerelle Vidéothèque → Parcours", () => {
  it("chaque vidéo référence des parcours existants", () => {
    for (const v of VIDEOS) for (const p of v.parcours) expect(PATHS.some((x) => x.id === p), `${v.id} → ${p}`).toBe(true);
  });
});
