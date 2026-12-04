import { expect, type Page, test } from "@playwright/test";

async function fillCheckout(page: Page) {
  await page.getByLabel("Prénom").fill("Camille");
  await page.getByLabel("Nom", { exact: true }).fill("Le Gall");
  await page.getByLabel("E-mail").fill("camille@example.com");
  await page.getByLabel("Adresse").fill("12 rue du Port");
  await page.getByLabel("Code postal").fill("29100");
  await page.getByLabel("Ville").fill("Douarnenez");
}

test("la collection d’accueil suit la maquette et se filtre", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /Grès, cire et feu de/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Vase Ondine/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Bougie Figuier/ })).toBeVisible();
  await page.getByRole("link", { name: "Bols", exact: true }).click();
  await expect(page.getByRole("link", { name: /Bol Marée/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Vase Ondine/ })).toHaveCount(0);
});

test("la fiche change d’émail, de taille, de prix, puis va au panier", async ({ page }) => {
  await page.goto("/produits/vase-ondine");
  await expect(page.getByRole("heading", { name: "Vase Ondine" })).toBeVisible();
  await expect(page.getByText(/68,00/)).toBeVisible();
  await page.getByRole("link", { name: "Émail Sauge" }).click();
  await expect(page).toHaveURL(/emai=Sauge/);
  await page.getByRole("link", { name: "Grand · 31 cm" }).click();
  await expect(page).toHaveURL(/taille=Grand/);
  await expect(page.getByText(/92,00/)).toBeVisible();
  await expect(page.getByText(/Émail — Sauge/)).toBeVisible();
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByRole("status")).toContainText("Ajouté au panier");
  await page.getByRole("link", { name: /Panier/ }).click();
  await expect(page.getByRole("heading", { name: "Panier" })).toBeVisible();
  await expect(page.getByRole("listitem").getByText("Sauge / Grand · 31 cm")).toBeVisible();
  await expect(page.getByRole("listitem").getByText(/92,00/)).toBeVisible();
});

test("une bougie ajoute la consigne, et la commande démo confirme", async ({ page }) => {
  await page.goto("/produits/bougie-figuier");
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByRole("status")).toContainText("Ajouté au panier");
  await page.goto("/panier");
  await expect(page.getByRole("listitem").filter({ hasText: "Consigne" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "2,00" })).toBeVisible();
  await page.getByRole("link", { name: "Passer la commande" }).click();
  await fillCheckout(page);
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(page.getByRole("heading", { name: "Merci." })).toBeVisible();
  await expect(page.getByText(/TM-/)).toBeVisible();
  await expect(page.getByText(/POT-/)).toBeVisible();
});

test("la pièce unique s’épuise après achat, et la pièce déjà vendue est bloquée", async ({ page }) => {
  await page.goto("/produits/vase-penmarch");
  await expect(page.getByRole("button", { name: "Épuisé" })).toBeDisabled();
  await expect(page.getByText("Pièce unique · vendue")).toBeVisible();

  await page.goto("/produits/pichet-iroise");
  await expect(page.getByText("Pièce unique", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Augmenter la quantité" })).toHaveCount(0);
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByRole("status")).toContainText("Ajouté au panier");
  await page.goto("/commande");
  await fillCheckout(page);
  await page.getByRole("button", { name: "Confirmer la commande" }).click();
  await expect(page.getByRole("heading", { name: "Merci." })).toBeVisible();
  await page.goto("/produits/pichet-iroise");
  await expect(page.getByRole("button", { name: "Épuisé" })).toBeDisabled();
});

test("un code pot donne un bon utilisable", async ({ page }) => {
  await page.goto("/consigne");
  await page.getByLabel("Code inscrit sous le pot").fill("POT-FIGUIER-204");
  await page.getByRole("button", { name: "Obtenir le bon" }).click();
  await expect(page.getByRole("status")).toContainText(/BON-/);
  await page.goto("/produits/bol-maree");
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByRole("status")).toContainText("Ajouté au panier");
  await page.goto("/panier");
  await expect(page.getByText(/Bon BON-/)).toBeVisible();
});

test("le menu mobile ouvre une collection", async ({ page, isMobile }) => {
  test.skip(!isMobile, "menu réservé au mobile");
  await page.goto("/");
  await page.getByRole("button", { name: "Ouvrir le menu" }).click();
  await page.getByRole("navigation", { name: "Navigation mobile" }).getByRole("link", { name: "Bougies" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Bougies" })).toBeVisible();
});
