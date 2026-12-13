import { expect, test } from "@playwright/test";
import path from "node:path";

test("créer un assistant, lui donner un PDF et un texte, et l'interroger hors ligne", async ({ page, browser }) => {
  // Fabrique un vrai PDF de deux pages avec Chromium.
  const maker = await browser.newPage();
  await maker.setContent(`<p>Présentation de l'appellation.</p><div style="page-break-before:always"></div><p>Les vaches doivent pâturer au minimum 150 jours par an. L'ensilage est interdit dans la ration des laitières.</p>`);
  const pdf = await maker.pdf({ format: "A4" });
  await maker.close();

  await page.goto("/assistants/mes-assistants");
  await page.getByRole("button", { name: "Créer un assistant" }).click();
  await page.getByLabel("Nom").fill("Mon AOP");
  await page.getByLabel("Ajouter des documents").setInputFiles([
    { name: "cahier-des-charges.pdf", mimeType: "application/pdf", buffer: pdf },
    { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("La rotation des cultures limite les maladies du colza.") },
  ]);
  await expect(page.getByText(/2 document\(s\)/)).toBeVisible({ timeout: 20_000 });

  await page.getByRole("radio", { name: /Hors ligne/ }).check({ force: true });
  await page.getByLabel("Votre question").fill("L'ensilage est-il autorisé ?");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText("L'ensilage est interdit dans la ration des laitières.", { exact: false }).first()).toBeVisible();
  await expect(page.getByText(/cahier-des-charges\.pdf, p\. 2/).first()).toBeVisible();

  // Document Word
  await page.getByLabel("Ajouter des documents").setInputFiles(path.join(__dirname, "fixtures", "compte-rendu.docx"));
  await expect(page.getByText(/3 document\(s\)/)).toBeVisible({ timeout: 20_000 });
  await page.getByLabel("Votre question").fill("Quand semer le tournesol ?");
  await page.getByRole("button", { name: "Envoyer" }).click();
  await expect(page.getByText(/après le 15 avril/).first()).toBeVisible();

  // Persistance locale : l'assistant est toujours là après rechargement.
  await page.reload();
  await expect(page.getByRole("button", { name: "Mon AOP" })).toBeVisible();
});
