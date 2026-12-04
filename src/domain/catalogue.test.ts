import { describe, expect, it } from "vitest";

import {
  applyPurchases,
  defaultSelection,
  filterCards,
  findVariant,
  maxPurchasable,
  productBadge,
  searchProducts,
  selectionFromParams,
  sortCards,
  stockMessage,
  toCard,
} from "@/domain/catalogue";
import { formatMoney, decimalToCents } from "@/domain/format";
import { getSeedProduct, homepageHandles, products } from "@/data/catalogue";

const ondine = getSeedProduct("vase-ondine");
const figuier = getSeedProduct("bougie-figuier");
const pichet = getSeedProduct("pichet-iroise");
const penmarch = getSeedProduct("vase-penmarch");

describe("catalogue", () => {
  it("formats euros in French", () => {
    expect(formatMoney(6800).replace(/\s/g, " ")).toBe("68,00 €");
    expect(decimalToCents("68.00")).toBe(6800);
    expect(decimalToCents("2.5")).toBe(250);
  });

  it("resolves glaze and size to price and art", () => {
    expect(ondine).toBeDefined();
    const variant = findVariant(ondine!, { Émail: "Sauge", Taille: "Grand · 31 cm" });
    expect(variant?.price.amount).toBe(9200);
    expect(variant?.media.type === "art" && variant.media.art.c1).toBe("#7f8f7a");
  });

  it("reads a glaze and a size from the query string", () => {
    const selection = selectionFromParams(ondine!, { emai: "Sauge", taille: "Grand · 31 cm" });
    expect(selection).toMatchObject({ Émail: "Sauge", Taille: "Grand · 31 cm" });
    expect(findVariant(ondine!, selection)?.price.amount).toBe(9200);
  });

  it("opens Ondine on the moyen rouille variant shown in the mock", () => {
    const selection = defaultSelection(ondine!);
    expect(selection).toEqual({ Émail: "Rouille", Taille: "Moyen · 24 cm" });
    expect(findVariant(ondine!, selection)?.price.amount).toBe(6800);
    expect(stockMessage(ondine!, findVariant(ondine!, selection)!).text).toBe("En stock · expédié sous 3 jours ouvrés");
  });

  it("marks low stock, unique pieces, and sold-out pieces", () => {
    const low = findVariant(ondine!, { Émail: "Grès clair", Taille: "Grand · 31 cm" });
    expect(stockMessage(ondine!, low!).text).toMatch(/Plus que 2/);
    expect(productBadge(ondine!)).toBe("Nouveau");
    expect(productBadge(figuier!)).toBe("Rechargeable");
    expect(productBadge(pichet!)).toBe("Pièce unique");
    expect(maxPurchasable(pichet!, pichet!.variants[0]!)).toBe(1);
    expect(productBadge(penmarch!)).toBe("Épuisé");
    expect(maxPurchasable(penmarch!, penmarch!.variants[0]!)).toBe(0);
  });

  it("keeps the homepage order of the collection mock", () => {
    const cards = sortCards(
      products.filter((product) => (homepageHandles as readonly string[]).includes(product.handle)).map(toCard),
      "nouveautes",
    );
    expect(cards.slice(0, 4).map((card) => card.handle)).toEqual([
      "vase-ondine",
      "bol-maree",
      "bougie-figuier",
      "soliflore-greve",
    ]);
    expect(cards[0]?.badge).toBe("Nouveau");
    expect(cards[2]?.badge).toBe("Rechargeable");
  });

  it("filters bowls without pulling vases", () => {
    const cards = filterCards(products.filter((product) => !product.hidden).map(toCard), ["Bol"]);
    expect(cards.map((card) => card.handle)).toEqual(["bol-maree"]);
  });

  it("searches without accents", () => {
    const found = searchProducts(products, "maree");
    expect(found.map((product) => product.handle)).toContain("bol-maree");
  });

  it("subtracts demo purchases from a unique piece", () => {
    const variantId = pichet!.variants[0]!.id;
    const [updated] = applyPurchases([pichet!], { [variantId]: 1 });
    expect(updated?.variants[0]?.availableForSale).toBe(false);
    expect(updated?.variants[0]?.quantityAvailable).toBe(0);
  });
});
