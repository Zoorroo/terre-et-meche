import type { Product, ProductCard, SortKey, Variant } from "@/domain/types";

export function optionValue(variant: Variant, name: string): string | undefined {
  return variant.selectedOptions.find((option) => option.name === name)?.value;
}

export function findVariant(product: Product, selection: Record<string, string>): Variant | undefined {
  return product.variants.find((variant) =>
    variant.selectedOptions.every((option) => selection[option.name] === option.value),
  );
}

export function findVariantById(
  products: readonly Product[],
  id: string,
): { product: Product; variant: Variant } | undefined {
  for (const product of products) {
    const variant = product.variants.find((item) => item.id === id);
    if (variant) return { product, variant };
  }
  return undefined;
}

export function defaultSelection(product: Product): Record<string, string> {
  const variant =
    product.variants.find((item) => item.featured && item.availableForSale && item.quantityAvailable > 0) ??
    product.variants.find((item) => item.availableForSale && item.quantityAvailable > 0) ??
    product.variants[0];
  if (!variant) return {};
  return Object.fromEntries(variant.selectedOptions.map((option) => [option.name, option.value]));
}

export function maxPurchasable(product: Product, variant: Variant): number {
  if (!variant.availableForSale || variant.quantityAvailable <= 0) return 0;
  if (product.pieceUnique) return Math.min(1, variant.quantityAvailable);
  return variant.quantityAvailable;
}

export function isSoldOut(product: Product): boolean {
  return product.variants.every((variant) => !variant.availableForSale || variant.quantityAvailable <= 0);
}

export function productBadge(product: Product): string | null {
  if (isSoldOut(product)) return "Épuisé";
  if (product.pieceUnique) return "Pièce unique";
  if (product.variants.some((variant) => variant.depositCents > 0)) return "Rechargeable";
  if (product.tags.includes("nouveau")) return "Nouveau";
  return null;
}

export function stockMessage(product: Product, variant: Variant): { tone: "ok" | "low" | "out"; text: string } {
  const left = variant.availableForSale ? variant.quantityAvailable : 0;
  if (left <= 0) {
    return {
      tone: "out",
      text: product.pieceUnique ? "Pièce unique · vendue" : "Rupture de stock",
    };
  }
  if (product.pieceUnique) {
    return { tone: "ok", text: "Pièce unique · en stock · expédiée sous 3 jours ouvrés" };
  }
  if (left <= 3) {
    return { tone: "low", text: `Plus que ${left} · expédié sous 3 jours ouvrés` };
  }
  return { tone: "ok", text: "En stock · expédié sous 3 jours ouvrés" };
}

export function applyPurchases(products: readonly Product[], purchases: Record<string, number>): Product[] {
  return products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => {
      const bought = purchases[variant.id] ?? 0;
      if (bought <= 0) return variant;
      const quantityAvailable = Math.max(0, variant.quantityAvailable - bought);
      return {
        ...variant,
        quantityAvailable,
        availableForSale: variant.availableForSale && quantityAvailable > 0,
      };
    }),
  }));
}

export function glazeSwatches(product: Product): { name: string; hex: string }[] {
  const seen = new Set<string>();
  const swatches: { name: string; hex: string }[] = [];
  for (const variant of product.variants) {
    const name = optionValue(variant, "Émail");
    if (!name || seen.has(name)) continue;
    seen.add(name);
    const hex = variant.media.type === "art" ? variant.media.art.c1 : "#C46A3F";
    swatches.push({ name, hex });
  }
  return swatches;
}

export function toCard(product: Product): ProductCard {
  const variant =
    product.variants.find((item) => item.featured) ??
    product.variants.find((item) => item.availableForSale) ??
    product.variants[0];
  if (!variant) {
    throw new Error(`Produit sans variante : ${product.handle}`);
  }
  const priceCents = Math.min(...product.variants.map((item) => item.price.amount));
  return {
    handle: product.handle,
    title: product.title,
    summary: product.excerpt,
    productType: product.productType,
    badge: productBadge(product),
    createdAt: product.createdAt,
    priceCents,
    soldOut: isSoldOut(product),
    swatches: glazeSwatches(product),
    media: variant.media,
  };
}

export function sortCards<T extends { createdAt: string; priceCents: number; title: string }>(
  cards: readonly T[],
  sort: SortKey,
): T[] {
  const copy = [...cards];
  const byTitle = (a: T, b: T) => a.title.localeCompare(b.title, "fr");
  if (sort === "prix-asc") copy.sort((a, b) => a.priceCents - b.priceCents || byTitle(a, b));
  else if (sort === "prix-desc") copy.sort((a, b) => b.priceCents - a.priceCents || byTitle(a, b));
  else copy.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : byTitle(a, b)));
  return copy;
}

export function filterCards<T extends { productType: string }>(
  cards: readonly T[],
  types: readonly string[] | null | undefined,
): T[] {
  if (!types) return [...cards];
  return cards.filter((card) => types.includes(card.productType));
}

export function parseSort(value: string | undefined): SortKey {
  if (value === "prix-asc" || value === "prix-desc") return value;
  return "nouveautes";
}

export const OPTION_QUERY: Record<string, string> = {
  Émail: "emai",
  Taille: "taille",
  Format: "format",
  Composition: "composition",
};

export function selectionFromParams(
  product: Product,
  params: Record<string, string | undefined>,
): Record<string, string> {
  const selection = defaultSelection(product);
  for (const option of product.options) {
    const key = OPTION_QUERY[option.name];
    const value = key ? params[key] : undefined;
    if (value && option.values.includes(value)) selection[option.name] = value;
  }
  if (!findVariant(product, selection)) return defaultSelection(product);
  return selection;
}

export function quantityFromParam(raw: string | undefined, max: number): number {
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) return 1;
  if (max <= 0) return 1;
  return Math.min(parsed, max);
}

export function productHref(handle: string, selection: Record<string, string>, quantity?: number): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(selection)) {
    const key = OPTION_QUERY[name];
    if (key && value) params.set(key, value);
  }
  if (quantity && quantity > 1) params.set("quantite", String(quantity));
  const query = params.toString();
  return query ? `/produits/${handle}?${query}` : `/produits/${handle}`;
}

export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

export function searchProducts(products: readonly Product[], query: string): Product[] {
  const needle = normalizeSearch(query);
  if (!needle) return [];
  return products.filter((product) => {
    const haystack = normalizeSearch(
      [
        product.title,
        product.excerpt,
        product.description,
        product.productType,
        product.tags.join(" "),
        ...product.variants.flatMap((variant) => variant.selectedOptions.map((option) => option.value)),
      ].join(" "),
    );
    return haystack.includes(needle);
  });
}

export function checkCartStock(
  lines: readonly { merchandiseId: string; quantity: number }[],
  products: readonly Product[],
): { ok: true } | { ok: false; code: "missing" | "unique-sold" | "unavailable" } {
  for (const line of lines) {
    const located = findVariantById(products, line.merchandiseId);
    if (!located) return { ok: false, code: "missing" };
    const { product, variant } = located;
    if (!variant.availableForSale || variant.quantityAvailable < line.quantity) {
      return { ok: false, code: product.pieceUnique ? "unique-sold" : "unavailable" };
    }
  }
  return { ok: true };
}
