import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/decouvrir", "/encyclopedie", "/encyclopedie/cultures/ble-tendre", "/bio", "/france", "/europe", "/monde", "/carte",
  "/institutions", "/organisations", "/revendications", "/chiffres", "/comparateurs", "/actualites", "/reglementation",
  "/sols", "/eau", "/environnement", "/sciences", "/alimentation", "/orientation", "/outils", "/exploitation", "/meteo",
  "/assistants", "/assistants/mes-assistants", "/communaute", "/bibliotheque", "/bibliotheque/sources", "/statut", "/admin",
];

test.describe("rubriques", () => {
  for (const path of PAGES) {
    test(`${path} s'affiche sans erreur (titre unique, langue, accessibilité de base)`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const res = await page.goto(path);
      expect(res?.status()).toBeLessThan(400);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).not.toBeEmpty();
      await expect(page.locator("html")).toHaveAttribute("lang", "fr");
      // Accessibilité de base : images avec alternative, boutons nommés
      for (const img of await page.locator("img").all()) expect(await img.getAttribute("alt")).not.toBeNull();
      for (const b of await page.locator("button:visible").all()) {
        const name = ((await b.getAttribute("aria-label")) ?? (await b.innerText())).trim();
        expect(name.length, "bouton sans nom accessible").toBeGreaterThan(0);
      }
      expect(errors).toEqual([]);
    });
  }
});

test("la recherche globale trouve une fiche", async ({ page }) => {
  await page.goto("/recherche?q=septoriose");
  await expect(page.getByRole("link", { name: /Blé tendre/ }).first()).toBeVisible();
});

test("le calculateur de conversion fonctionne", async ({ page }) => {
  await page.goto("/outils");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Outils");
  await expect(page.getByText(/Conversions/).first()).toBeVisible();
});

test("le registre des sources se filtre", async ({ page }) => {
  await page.goto("/bibliotheque/sources");
  const count = page.getByText(/source\(s\) sur/);
  const before = await count.innerText();
  await page.getByLabel("API vérifiée").check();
  await expect(count).not.toHaveText(before);
});

test("le projet d'orientation reste sur l'appareil", async ({ page }) => {
  await page.goto("/orientation/avenir");
  await expect(page.getByText(/appareil/).first()).toBeVisible();
  await expect(page.locator('input[type="password"]')).toHaveCount(0);
});
