import { describe, expect, it } from "vitest";

import { mapProduct, type ShopifyProductNode } from "@/shopify/map";
import { diffCartLines } from "@/shopify/diff";
import { CART_CREATE, PRODUCT_QUERY } from "@/shopify/queries";
import { isShopifyConfigured, storefrontEndpoint } from "@/shopify/env";
import { createStorefrontClient } from "@/shopify/client";

const fixture: ShopifyProductNode = {
  id: "gid://shopify/Product/1",
  handle: "vase-test",
  title: "Vase test",
  description: "Un vase de test.",
  productType: "Vase",
  tags: ["piece-unique"],
  vendor: "Terre & Mèche",
  createdAt: "2026-10-01T00:00:00Z",
  options: [{ name: "Émail", values: ["Rouille"] }],
  collections: { nodes: [{ handle: "ceramique" }] },
  pieceUnique: { value: "true" },
  deposit: { value: "200" },
  variants: {
    nodes: [
      {
        id: "gid://shopify/ProductVariant/1",
        title: "Rouille",
        sku: "TEST",
        availableForSale: true,
        quantityAvailable: null,
        price: { amount: "68.00", currencyCode: "EUR" },
        selectedOptions: [{ name: "Émail", value: "Rouille" }],
        image: null,
      },
    ],
  },
};

describe("shopify adapter", () => {
  it("maps metafields, decimal prices, and hidden inventory", () => {
    const product = mapProduct(fixture);
    expect(product.pieceUnique).toBe(true);
    expect(product.collectionHandles).toEqual(["ceramique"]);
    expect(product.variants[0]?.price.amount).toBe(6800);
    expect(product.variants[0]?.quantityAvailable).toBe(1);
    expect(product.variants[0]?.depositCents).toBe(200);
    expect(product.variants[0]?.media.type).toBe("art");
  });

  it("hides the consigne product", () => {
    const product = mapProduct({ ...fixture, handle: "consigne-pot", tags: [], pieceUnique: null, deposit: null });
    expect(product.hidden).toBe(true);
    expect(product.variants[0]?.depositCents).toBe(0);
  });

  it("diffs remote cart lines by variant and parent", () => {
    const diff = diffCartLines(
      [{ id: "remote-1", merchandiseId: "v1", quantity: 1, parent: null }],
      [
        { id: "local-1", merchandiseId: "v1", quantity: 2, attributes: [] },
        {
          id: "local-2",
          merchandiseId: "consigne",
          quantity: 2,
          attributes: [
            { key: "kind", value: "consigne" },
            { key: "parent", value: "v1" },
          ],
        },
      ],
    );
    expect(diff.update).toEqual([{ id: "remote-1", quantity: 2 }]);
    expect(diff.add.map((line) => line.merchandiseId)).toEqual(["consigne"]);
    expect(diff.remove).toEqual([]);
  });

  it("asks the Storefront API for inventory, checkout, and the token header", async () => {
    expect(PRODUCT_QUERY).toContain("quantityAvailable");
    expect(PRODUCT_QUERY).toContain("piece_unique");
    expect(CART_CREATE).toContain("checkoutUrl");
    expect(isShopifyConfigured({})).toBe(false);
    expect(storefrontEndpoint({ SHOPIFY_STORE_DOMAIN: "terre.myshopify.com", SHOPIFY_API_VERSION: "2026-10" })).toBe(
      "https://terre.myshopify.com/api/2026-10/graphql.json",
    );

    const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("X-Shopify-Storefront-Access-Token")).toBe("test-token");
      expect(String(input)).toBe("https://terre.myshopify.com/api/2026-10/graphql.json");
      return new Response(JSON.stringify({ data: { shop: { name: "Terre" } } }), { status: 200 });
    };
    const client = createStorefrontClient(
      { SHOPIFY_STORE_DOMAIN: "terre.myshopify.com", SHOPIFY_STOREFRONT_ACCESS_TOKEN: "test-token", SHOPIFY_API_VERSION: "2026-10" },
      fetchImpl,
    );
    const data = await client<{ shop: { name: string } }>("query { shop { name } }");
    expect(data.shop.name).toBe("Terre");
  });
});
