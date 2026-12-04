import { applyPurchases, checkCartStock, findVariantById, searchProducts } from "@/domain/catalogue";
import { collections, products as seedProducts } from "@/data/catalogue";
import type { Availability, Product } from "@/domain/types";
import type { CatalogRepository } from "@/catalog/repository";

export function createMockCatalog(purchases: Record<string, number> = {}): CatalogRepository {
  const products = applyPurchases(seedProducts, purchases);

  function visible(list: readonly Product[], includeHidden = false): Product[] {
    return list.filter((product) => includeHidden || !product.hidden);
  }

  return {
    async listCollections() {
      return collections;
    },
    async getCollection(handle) {
      const collection = collections.find((item) => item.handle === handle);
      if (!collection) return null;
      const items = collection.productHandles.flatMap((productHandle) => {
        const product = products.find((item) => item.handle === productHandle && !item.hidden);
        return product ? [product] : [];
      });
      return { ...collection, products: items };
    },
    async getProduct(handle) {
      return products.find((product) => product.handle === handle && !product.hidden) ?? null;
    },
    async listProducts(options) {
      return visible(products, options?.includeHidden ?? false);
    },
    async search(query) {
      return searchProducts(visible(products), query);
    },
    async checkAvailability(variantIds) {
      return variantIds.map((variantId): Availability => {
        const located = findVariantById(products, variantId);
        if (!located) return { variantId, quantityAvailable: 0, availableForSale: false };
        return {
          variantId,
          quantityAvailable: located.variant.quantityAvailable,
          availableForSale: located.variant.availableForSale,
        };
      });
    },
  };
}

export { checkCartStock };
