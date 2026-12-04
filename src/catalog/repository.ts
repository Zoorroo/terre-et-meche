import type { Availability, Collection, CollectionDetail, Product } from "@/domain/types";

export interface CatalogRepository {
  listCollections(): Promise<Collection[]>;
  getCollection(handle: string): Promise<CollectionDetail | null>;
  getProduct(handle: string): Promise<Product | null>;
  listProducts(options?: { includeHidden?: boolean }): Promise<Product[]>;
  search(query: string): Promise<Product[]>;
  checkAvailability(variantIds: readonly string[]): Promise<Availability[]>;
}
