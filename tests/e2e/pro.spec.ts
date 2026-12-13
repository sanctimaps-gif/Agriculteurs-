import { expect, test, type Page } from "@playwright/test";

/** Espace professionnel « AgriTerre Exploitation » : données locales, démonstration fictive, saisie terrain. */

const PRO_PAGES = [
  "", "parcelles", "exploitation", "cultures", "interventions", "sols", "elevage", "materiel", "stocks", "recoltes",
  "meteo", "eau", "economie", "documents", "calendrier", "analyses", "simulations", "assistants", "donnees", "recherche?q=parcelle",
];

async function loadDemo(page: Page, profile = "polyculture_elevage") {
  await page.goto("/pro");
  await page.evaluate(() => localStorage.removeItem("agriterre:pro"));
  await page.reload();
  await page.selectOption("#demo-profile", profile);
  await page.getByRole("button", { name: "Charger la démonstration" }).click();
  await expect(page.getByRole("note").filter({ hasText: "données fictives" })).toBeVisible();
}

test("première visite : création de l'espace sans données inventées", async ({ page }) => {
  await page.goto("/pro");
  await page.evaluate(() => localStorage.removeItem("agriterre:pro"));
  await page.reload();
  await page.getByLabel(/Nom de l.exploitation/).fill("Ferme test");
  await page.getByText("Maraîchage", { exact: false }).first().click();
  await page.getByRole("button", { name: /Créer mon espace/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("coup d");
  await expect(page.getByText("Sur cet appareil · non synchronisé")).toBeVisible();
  const ws = await page.evaluate(() => JSON.parse(localStorage.getItem("agriterre:pro")!));
  expect(ws.farm.name).toBe("Ferme test");
  expect(ws.data.plots).toHaveLength(0);
  expect(ws.demo).toBeFalsy();
});

test.describe("modules (démonstration fictive)", () => {
  test("toutes les pages de l'espace s'affichent sans erreur", async ({ page }) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`${page.url()} ${e.message}`));
    await loadDemo(page);
    for (const p of PRO_PAGES) {
      await page.goto(`/pro/${p}`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByText("données fictives").first()).toBeVisible();
      const unnamed = await page.evaluate(() => [...document.querySelectorAll("button")]
        .filter((b) => b.offsetParent !== null && !(b.getAttribute("aria-label") ?? b.textContent ?? "").trim())
        .map((b) => b.outerHTML.slice(0, 120)));
      expect(unnamed, `boutons sans nom sur /pro/${p}`).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test("saisie rapide d'une intervention, enregistrée et journalisée", async ({ page }) => {
    await loadDemo(page, "grandes_cultures");
    const count = () => page.evaluate(() => JSON.parse(localStorage.getItem("agriterre:pro")!).data.activities.length as number);
    const before = await count();
    await page.getByRole("button", { name: "Intervention", exact: true }).click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog).toBeVisible();
    await dialog.getByLabel(/Type d.opération/).selectOption({ index: 1 });
    await dialog.getByRole("button", { name: /Enregistrer/ }).first().click();
    await expect.poll(count).toBe(before + 1);
    const last = await page.evaluate(() => { const ws = JSON.parse(localStorage.getItem("agriterre:pro")!); return ws.journal.at(-1); });
    expect(last.action).toBe("create");
    expect(last.collection).toBe("activities");
  });

  test("le journal permet d'annuler une modification", async ({ page }) => {
    await loadDemo(page, "maraichage");
    await page.getByRole("button", { name: "Tâche", exact: true }).click();
    const dialog = page.locator("dialog[open]");
    await dialog.getByLabel(/^Tâche/).first().fill("Tâche à annuler");
    await dialog.getByRole("button", { name: /Enregistrer/ }).first().click();
    await page.goto("/pro/donnees");
    page.on("dialog", (d) => d.accept());
    await page.getByRole("region", { name: "Journal des modifications" }).getByRole("button", { name: "Annuler" }).first().click();
    await expect(page.getByText("Modification annulée.")).toBeVisible();
    const tasks = await page.evaluate(() => JSON.parse(localStorage.getItem("agriterre:pro")!).data.tasks as { title?: string; deletedAt?: string }[]);
    expect(tasks.find((t) => t.title === "Tâche à annuler")?.deletedAt).toBeTruthy();
  });

  test("les assistants IA n'ont accès à aucune catégorie par défaut", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/pro/assistants");
    const ws = await page.evaluate(() => JSON.parse(localStorage.getItem("agriterre:pro")!));
    expect(Object.values(ws.settings.aiPermissions).flat()).toHaveLength(0);
    await expect(page.getByText(/Voir exactement ce qui sera envoyé/)).toBeVisible();
  });

  test("les indicateurs non calculables sont signalés comme tels", async ({ page }) => {
    await loadDemo(page);
    await page.goto("/pro/analyses");
    await expect(page.getByText(/non calcul/i).first()).toBeVisible();
  });
});
