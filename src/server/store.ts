import "server-only";

import { DemoCart } from "@/catalog/demo-cart";
import { createMockCatalog } from "@/catalog/mock-repository";
import type { CatalogRepository } from "@/catalog/repository";
import { applyPurchases, checkCartStock } from "@/domain/catalogue";
import { createOrderNumber } from "@/domain/order";
import type { Buyer, CartMutation, CartView, Order } from "@/domain/types";
import { products as seedProducts } from "@/data/catalogue";
import { clearShopifyCartId, readDemoState, readShopifyCartId, writeDemoState, writeShopifyCartId } from "@/server/session";
import { ShopifyCartRepository } from "@/shopify/cart-repository";
import { createStorefrontClient } from "@/shopify/client";
import { isShopifyConfigured } from "@/shopify/env";
import { ShopifyCatalogRepository } from "@/shopify/repository";

export type StoreMode = "demo" | "shopify";

export function storeMode(): StoreMode {
  return isShopifyConfigured() ? "shopify" : "demo";
}

export async function getCatalog(): Promise<CatalogRepository> {
  if (storeMode() === "shopify") return new ShopifyCatalogRepository(createStorefrontClient());
  const state = await readDemoState();
  return createMockCatalog(state.purchases);
}

async function shopifyCart(): Promise<ShopifyCartRepository> {
  const client = createStorefrontClient();
  return new ShopifyCartRepository(
    client,
    {
      get: readShopifyCartId,
      set: writeShopifyCartId,
      clear: clearShopifyCartId,
    },
    new ShopifyCatalogRepository(client),
  );
}

export async function getCart(): Promise<CartView> {
  if (storeMode() === "shopify") return (await shopifyCart()).getCart();
  return new DemoCart(await readDemoState()).view();
}

async function withDemo(change: (cart: DemoCart) => CartMutation | Promise<CartMutation>): Promise<CartMutation> {
  const cart = new DemoCart(await readDemoState());
  const result = await change(cart);
  await writeDemoState(cart.snapshot());
  return result;
}

export async function addToCart(variantId: string, quantity: number): Promise<CartMutation> {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    const cart = await getCart();
    return { ok: false, code: "stock", cart };
  }
  if (storeMode() === "shopify") return (await shopifyCart()).addItem(variantId, quantity);
  return withDemo((cart) => cart.add(variantId, quantity));
}

export async function updateCartLine(lineId: string, quantity: number): Promise<CartMutation> {
  if (storeMode() === "shopify") return (await shopifyCart()).updateItem(lineId, quantity);
  return withDemo((cart) => cart.update(lineId, quantity));
}

export async function removeCartLine(lineId: string): Promise<CartMutation> {
  if (storeMode() === "shopify") return (await shopifyCart()).removeItem(lineId);
  return withDemo((cart) => cart.remove(lineId));
}

export async function applyReturnCode(code: string) {
  if (storeMode() === "shopify") {
    const cart = await getCart();
    return { ok: false as const, code: "voucher" as const, cart };
  }
  const demo = new DemoCart(await readDemoState());
  const result = demo.applyCode(code);
  await writeDemoState(demo.snapshot());
  return result;
}

export async function clearReturnVoucher(): Promise<void> {
  if (storeMode() === "shopify") return;
  const demo = new DemoCart(await readDemoState());
  demo.clearVoucher();
  await writeDemoState(demo.snapshot());
}

export async function getCheckoutUrl(): Promise<string | null> {
  if (storeMode() !== "shopify") return null;
  return (await shopifyCart()).checkoutUrl();
}

export async function getOrders(): Promise<Order[]> {
  if (storeMode() === "shopify") return [];
  return (await readDemoState()).orders;
}

export async function placeDemoOrder(buyer: Buyer) {
  const demo = new DemoCart(await readDemoState());
  const result = demo.checkout(buyer, createOrderNumber(new Date(), String(Math.floor(Math.random() * 89 + 10))), new Date());
  if (result.ok) await writeDemoState(demo.snapshot());
  return result;
}

export async function assertCheckoutReady() {
  if (storeMode() === "shopify") return (await shopifyCart()).assertAvailable();
  const state = await readDemoState();
  if (state.cart.lines.length === 0) return { ok: false as const, code: "empty" as const };
  return checkCartStock(state.cart.lines, applyPurchases(seedProducts, state.purchases));
}
