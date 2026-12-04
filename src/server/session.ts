import "server-only";

import { cookies } from "next/headers";
import { z } from "zod";

import { freshDemoState, type DemoState } from "@/catalog/demo-cart";
import { orderSchema, slimCartSchema, voucherSchema } from "@/domain/schemas";

const CART = "tm_cart";
const VOUCHER = "tm_voucher";
const PURCHASES = "tm_purchases";
const ORDERS = "tm_orders";
const REDEEMED = "tm_redeemed";
const SHOPIFY_CART = "tm_shopify_cart";
const FLASH = "tm_flash";

const purchasesSchema = z.record(z.string(), z.number().int().nonnegative());
const ordersSchema = z.array(orderSchema).max(5);
const redeemedSchema = z.array(z.string()).max(20);
const flashSchema = z.object({
  formError: z.string().nullable(),
  fieldErrors: z.record(z.string(), z.string()),
  values: z.record(z.string(), z.string()),
});

export type CheckoutFlash = z.infer<typeof flashSchema>;

const cookieBase = {
  httpOnly: true,
  sameSite: "lax" as const,
  // Secure cookies are dropped on http://localhost. Turn them on only for an https site URL.
  secure: (process.env.NEXT_PUBLIC_SITE_URL ?? "").startsWith("https://"),
  path: "/",
};

async function readRaw(name: string): Promise<string | undefined> {
  const jar = await cookies();
  return jar.get(name)?.value;
}

async function writeRaw(name: string, value: string, maxAge = 60 * 60 * 24 * 30) {
  const jar = await cookies();
  jar.set(name, value, { ...cookieBase, maxAge });
}

async function clearRaw(name: string) {
  const jar = await cookies();
  jar.delete(name);
}

function parseJson<T>(raw: string | undefined, schema: z.ZodType<T>, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = schema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}

export async function readDemoState(): Promise<DemoState> {
  const fresh = freshDemoState();
  const [cartRaw, voucherRaw, purchasesRaw, ordersRaw, redeemedRaw] = await Promise.all([
    readRaw(CART),
    readRaw(VOUCHER),
    readRaw(PURCHASES),
    readRaw(ORDERS),
    readRaw(REDEEMED),
  ]);
  return {
    cart: parseJson(cartRaw, slimCartSchema, fresh.cart),
    voucher: parseJson(voucherRaw, voucherSchema.nullable(), null),
    purchases: parseJson(purchasesRaw, purchasesSchema, {}),
    orders: parseJson(ordersRaw, ordersSchema, []),
    redeemed: parseJson(redeemedRaw, redeemedSchema, []),
  };
}

export async function writeDemoState(state: DemoState): Promise<void> {
  await writeRaw(CART, JSON.stringify(state.cart));
  if (state.voucher) await writeRaw(VOUCHER, JSON.stringify(state.voucher));
  else await clearRaw(VOUCHER);
  await writeRaw(PURCHASES, JSON.stringify(state.purchases));
  await writeRaw(ORDERS, JSON.stringify(state.orders));
  await writeRaw(REDEEMED, JSON.stringify(state.redeemed));
}

export async function readShopifyCartId(): Promise<string | null> {
  const raw = await readRaw(SHOPIFY_CART);
  if (!raw) return null;
  try {
    const parsed = z.string().min(10).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function writeShopifyCartId(id: string): Promise<void> {
  await writeRaw(SHOPIFY_CART, JSON.stringify(id));
}

export async function clearShopifyCartId(): Promise<void> {
  await clearRaw(SHOPIFY_CART);
}

export async function readFlash(): Promise<CheckoutFlash | null> {
  return parseJson(await readRaw(FLASH), flashSchema.nullable(), null);
}

export async function writeFlash(flash: CheckoutFlash): Promise<void> {
  await writeRaw(FLASH, JSON.stringify(flash), 60 * 10);
}

export async function clearFlash(): Promise<void> {
  await clearRaw(FLASH);
}
