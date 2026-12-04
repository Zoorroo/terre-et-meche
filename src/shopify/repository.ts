import type { CatalogRepository } from "@/catalog/repository";
import { findVariantById } from "@/domain/catalogue";
import type { Availability, Collection, CollectionDetail } from "@/domain/types";
import type { StorefrontClient } from "@/shopify/client";
import { mapProduct, type ShopifyProductNode } from "@/shopify/map";
import { AVAILABILITY_QUERY, COLLECTION_QUERY, COLLECTIONS_QUERY, PRODUCT_QUERY, PRODUCTS_QUERY, SEARCH_QUERY } from "@/shopify/queries";

type CollectionNode = {
  id: string;
  handle: string;
  title: string;
  description: string;
  products: { nodes: { handle: string }[] };
};

export class ShopifyCatalogRepository implements CatalogRepository {
  constructor(private readonly client: StorefrontClient) {}

  async listCollections(): Promise<Collection[]> {
    const data = await this.client<{ collections: { nodes: CollectionNode[] } }>(COLLECTIONS_QUERY, { first: 20 });
    return data.collections.nodes.map((node) => ({
      id: node.id,
      handle: node.handle,
      title: node.title,
      description: node.description,
      productHandles: node.products.nodes.map((product) => product.handle),
    }));
  }

  async getCollection(handle: string): Promise<CollectionDetail | null> {
    const data = await this.client<{ collection: (CollectionNode & { products: { nodes: ShopifyProductNode[] } }) | null }>(
      COLLECTION_QUERY,
      { handle },
    );
    if (!data.collection) return null;
    const products = data.collection.products.nodes.map(mapProduct).filter((product) => !product.hidden);
    return {
      id: data.collection.id,
      handle: data.collection.handle,
      title: data.collection.title,
      description: data.collection.description,
      productHandles: products.map((product) => product.handle),
      products,
    };
  }

  async getProduct(handle: string) {
    const data = await this.client<{ product: ShopifyProductNode | null }>(PRODUCT_QUERY, { handle });
    if (!data.product) return null;
    const product = mapProduct(data.product);
    return product.hidden ? null : product;
  }

  async listProducts(options?: { includeHidden?: boolean }) {
    const data = await this.client<{ products: { nodes: ShopifyProductNode[] } }>(PRODUCTS_QUERY, { first: 50 });
    const products = data.products.nodes.map(mapProduct);
    return options?.includeHidden ? products : products.filter((product) => !product.hidden);
  }

  async search(query: string) {
    const data = await this.client<{ search: { nodes: ShopifyProductNode[] } }>(SEARCH_QUERY, { query, first: 20 });
    return data.search.nodes.map(mapProduct).filter((product) => !product.hidden);
  }

  async checkAvailability(variantIds: readonly string[]): Promise<Availability[]> {
    if (variantIds.length === 0) return [];
    const data = await this.client<{
      nodes: ({ id: string; availableForSale: boolean; quantityAvailable?: number | null } | null)[];
    }>(AVAILABILITY_QUERY, { ids: [...variantIds] });
    const products = await this.listProducts({ includeHidden: true });
    return variantIds.map((variantId) => {
      const node = data.nodes.find((item) => item?.id === variantId);
      const located = findVariantById(products, variantId);
      const pieceUnique = located?.product.pieceUnique ?? false;
      if (!node) return { variantId, quantityAvailable: 0, availableForSale: false };
      const quantity =
        typeof node.quantityAvailable === "number" ? node.quantityAvailable : node.availableForSale ? (pieceUnique ? 1 : 99) : 0;
      return {
        variantId,
        quantityAvailable: quantity,
        availableForSale: node.availableForSale && quantity > 0,
      };
    });
  }
}
