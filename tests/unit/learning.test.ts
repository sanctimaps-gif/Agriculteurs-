import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PATHS, pathProgress, recommend } from "@/lib/learning/paths";

/** Vérifie qu'une route existe dans src/app (segments dynamiques acceptés). */
function routeExists(href: string) {
  const parts = href.split("#")[0].split("/").filter(Boolean);
  let dir = path.join(process.cwd(), "src/app");
  for (const p of parts) {
    if (existsSync(path.join(dir, p))) { dir = path.join(dir, p); continue; }
    const dyn = readdirSync(dir).find((d) => d.startsWith("["));
    if (!dyn) return false;
    dir = path.join(dir, dyn);
  }
  return existsSync(path.join(dir, "page.tsx"));
}

describe("parcours", () => {
  it("toutes les étapes pointent vers des pages existantes", () => {
    for (const p of PATHS) for (const s of p.steps) expect(routeExists(s.href), s.href).toBe(true);
  });
  it("calcule la progression (visites, quiz, coches)", () => {
    const p = PATHS.find((x) => x.id === "sols-eau")!;
    const r = pathProgress(p, new Set(["/sols", "/lab/texture-du-sol"]), { "bilan-hydrique": { quiz: 1 } }, new Set(["/meteo"]));
    expect(r.done).toBe(3); // /sols, quiz bilan, /meteo ; la visite seule ne valide pas une étape à quiz
    expect(r.finished).toBe(false);
  });
  it("recommande selon le profil", () => {
    expect(recommend({ level: "", interests: [], goal: "", minutesPerWeek: null })).toEqual([]);
    expect(recommend({ level: "decouverte", interests: ["elevage"], goal: "", minutesPerWeek: null })[0].id).toBe("elevage");
  });
});
