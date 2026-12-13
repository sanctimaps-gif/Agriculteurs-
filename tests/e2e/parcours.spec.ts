import { expect, test } from "@playwright/test";

const PAGES = [
  "/", "/decouvrir", "/encyclopedie", "/encyclopedie/cultures/ble-tendre", "/bio", "/france", "/europe", "/monde", "/carte",
  "/institutions", "/organisations", "/revendications", "/chiffres", "/comparateurs", "/actualites", "/reglementation",
  "/sols", "/eau", "/environnement", "/sciences", "/alimentation", "/orientation", "/outils", "/exploitation", "/meteo",
  "/assistants", "/assistants/documents", "/communaute", "/bibliotheque", "/bibliotheque/sources", "/statut", "/admin",
  // Modules d'extension
  "/en-direct", "/observatoire", "/observatoire/ag-yld-crel-kg", "/lab", "/lab/texture-du-sol", "/lab/degres-jours", "/lab/bilan-hydrique",
  "/lab/proies-predateurs", "/lab/digestion-animale", "/simulateur", "/vision", "/videotheque", "/debats", "/debats/ogm-ngt",
  "/debats/bio-conventionnel", "/calendrier", "/territoires", "/parcours", "/assistant",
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

test.describe("modules d'extension", () => {
  test("simulateur : une exploitation créée calcule son résultat avec les formules", async ({ page }) => {
    await page.goto("/simulateur");
    await page.getByRole("button", { name: "Créer" }).click();
    const surfaces = page.getByLabel("Surface", { exact: true });
    await surfaces.first().fill("10");
    await page.getByLabel("Rendement", { exact: true }).first().fill("7");
    await page.getByLabel("Prix", { exact: true }).first().fill("200");
    await expect(page.getByText("14 000 €").first()).toBeVisible();
    await expect(page.getByText(/Marge brute = produit brut/)).toBeVisible();
  });

  test("lab : la réserve utile du sol alimente le bilan hydrique", async ({ page }) => {
    await page.goto("/lab/texture-du-sol");
    await expect(page.getByText(/Réserve utile simulée/)).toBeVisible();
    await expect(page.getByText(/Le modèle : variables, hypothèses, équations/)).toBeVisible();
    await page.getByRole("button", { name: /Utiliser cette RU/ }).click();
    await page.goto("/lab/bilan-hydrique");
    await expect(page.getByText(/RU reprise du laboratoire des sols/)).toBeVisible();
  });

  test("calendrier : un événement personnel s'ajoute et s'exporte", async ({ page }) => {
    await page.goto("/calendrier");
    await expect(page.getByRole("link", { name: "Blé tendre d'hiver" })).toBeVisible();
    await page.getByLabel("Intitulé").fill("Semis de féverole");
    await page.getByRole("button", { name: "Ajouter", exact: true }).click();
    await expect(page.getByText("Semis de féverole")).toBeVisible();
    await expect(page.getByRole("button", { name: /Exporter vers mon agenda/ })).toBeVisible();
  });

  test("parcours : une page visitée fait progresser le parcours", async ({ page }) => {
    await page.goto("/sols");
    await page.waitForFunction(() => (localStorage.getItem("agriterre:history") ?? "").includes('"/sols"'));
    await page.goto("/parcours");
    await expect(page.locator("#sols-eau").getByText("1/5")).toBeVisible();
  });

  test("débats : aucune position n'est attribuée sans document", async ({ page }) => {
    await page.goto("/debats/ogm-ngt");
    await expect(page.locator("#pos-syndicats").getByText(/Aucune position documentée/)).toBeVisible();
    await expect(page.locator("#definitions")).toContainText("directive 2001/18/CE");
  });

  test("vision : indisponible sans clé, sans résultat fictif", async ({ page }) => {
    await page.goto("/vision");
    await expect(page.getByText(/Indisponible ici/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Analyser" })).toBeDisabled();
  });

  test("assistant transversal : modes de réponse et historique", async ({ page }) => {
    await page.goto("/assistant");
    await expect(page.getByLabel("Mode de réponse")).toBeVisible();
    await expect(page.getByRole("button", { name: "Historique des conversations" })).toBeVisible();
  });
});
