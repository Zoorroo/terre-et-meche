import { storefrontEndpoint, type ShopifyEnv } from "@/shopify/env";

export class StorefrontError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorefrontError";
  }
}

type GraphqlResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

export type StorefrontClient = <T>(query: string, variables?: Record<string, unknown>) => Promise<T>;

export function createStorefrontClient(
  env: ShopifyEnv = process.env,
  fetchImpl: typeof fetch = fetch,
): StorefrontClient {
  return async function storefront<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
    const token = env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
    if (!token || !env.SHOPIFY_STORE_DOMAIN) {
      throw new StorefrontError("Shopify n’est pas configuré.");
    }
    const response = await fetchImpl(storefrontEndpoint(env), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": token,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });
    if (!response.ok) {
      throw new StorefrontError(`La boutique Shopify a répondu ${response.status}.`);
    }
    const payload = (await response.json()) as GraphqlResponse<T>;
    if (payload.errors?.length) {
      throw new StorefrontError(payload.errors.map((error) => error.message).join(" "));
    }
    if (!payload.data) throw new StorefrontError("Réponse Shopify vide.");
    return payload.data;
  };
}
