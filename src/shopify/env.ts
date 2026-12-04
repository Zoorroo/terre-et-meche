export type ShopifyEnv = Record<string, string | undefined>;

export function isShopifyConfigured(env: ShopifyEnv = process.env): boolean {
  return Boolean(env.SHOPIFY_STORE_DOMAIN && env.SHOPIFY_STOREFRONT_ACCESS_TOKEN);
}

export function storefrontEndpoint(env: ShopifyEnv = process.env): string {
  const domain = env.SHOPIFY_STORE_DOMAIN;
  if (!domain) throw new Error("SHOPIFY_STORE_DOMAIN manquant");
  const version = env.SHOPIFY_API_VERSION || "2026-10";
  return `https://${domain}/api/${version}/graphql.json`;
}
