import { describe, expect, it } from "vitest";

import { DemoCart, freshDemoState } from "@/catalog/demo-cart";
import { addItem, emptyCart, hydrate } from "@/domain/cart";
import { findVariant } from "@/domain/catalogue";
import { checkoutSchema } from "@/domain/schemas";
import { makeVoucher } from "@/domain/order";
import { getSeedProduct, products } from "@/data/catalogue";

const figuier = getSeedProduct("bougie-figuier")!;
const pichet = getSeedProduct("pichet-iroise")!;
const table = getSeedProduct("coffret-table")!;
const figuierVariant = findVariant(figuier, { Émail: "Terre cuite", Format: "Pot 180 ml · 45 h" })!;
const bowlsOnly = table.variants.find((variant) => variant.depositCents === 0)!;

describe("cart and consigne", () => {
  it("adds a deposit line with the candle", () => {
    const result = addItem(emptyCart(), products, figuierVariant.id, 2);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const view = hydrate(result.cart, products, null);
    const deposit = view.lines.find((line) => line.isDeposit);
    expect(deposit?.quantity).toBe(2);
    expect(deposit?.lineTotal).toBe(400);
    expect(view.totals.deposit).toBe(400);
    expect(view.totals.total).toBe(figuierVariant.price.amount * 2 + 400);
  });

  it("keeps the deposit in step with the candle and removes it together", () => {
    const cart = new DemoCart(freshDemoState());
    cart.add(figuierVariant.id, 1);
    const line = cart.view().lines.find((item) => !item.isDeposit)!;
    cart.update(line.id, 3);
    expect(cart.view().lines.find((item) => item.isDeposit)?.quantity).toBe(3);
    cart.remove(line.id);
    expect(cart.view().lines).toHaveLength(0);
  });

  it("refuses a second unique piece and a direct consigne line", () => {
    const cart = new DemoCart(freshDemoState());
    expect(cart.add(pichet.variants[0]!.id, 1).ok).toBe(true);
    expect(cart.add(pichet.variants[0]!.id, 1)).toMatchObject({ ok: false, code: "unique" });
    expect(cart.add("gid://shopify/ProductVariant/900001", 1)).toMatchObject({ ok: false, code: "consigne" });
  });

  it("does not consign a coffret variant without a jar", () => {
    const cart = new DemoCart(freshDemoState());
    cart.add(bowlsOnly.id, 1);
    expect(cart.view().lines.some((line) => line.isDeposit)).toBe(false);
  });

  it("blocks checkout once the unique piece has been bought", () => {
    const cart = new DemoCart(freshDemoState());
    cart.add(pichet.variants[0]!.id, 1);
    const first = cart.checkout(buyer(), "TM-100001", new Date("2026-11-01T10:00:00Z"));
    expect(first.ok).toBe(true);
    const again = new DemoCart(cart.snapshot());
    again.add(pichet.variants[0]!.id, 1);
    expect(again.view().lines).toHaveLength(0);
  });

  it("issues a return code and applies it once", () => {
    const cart = new DemoCart(freshDemoState());
    cart.add(figuierVariant.id, 1);
    const placed = cart.checkout(buyer(), "TM-204811", new Date("2026-11-02T10:00:00Z"));
    expect(placed.ok).toBe(true);
    if (!placed.ok) return;
    expect(placed.order.returnCodes[0]?.code).toBe("POT-204811-1");
    expect(placed.order.returnCodes[0]?.cents).toBe(200);
    const next = new DemoCart(cart.snapshot());
    next.add(figuierVariant.id, 1);
    const applied = next.applyCode(placed.order.returnCodes[0]!.code);
    expect(applied.ok).toBe(true);
    if (!applied.ok) return;
    expect(applied.voucher.code).toMatch(/^BON-[0-9A-F]{4}$/);
    expect(applied.cart.totals.discount).toBe(200);
    const consumed = next.checkout(buyer(), "TM-204812", new Date("2026-11-03T10:00:00Z"));
    expect(consumed.ok).toBe(true);
    const replay = new DemoCart(next.snapshot()).applyCode(placed.order.returnCodes[0]!.code);
    expect(replay.ok).toBe(false);
  });

  it("accepts a seeded jar code before any order", () => {
    const cart = new DemoCart(freshDemoState());
    const applied = cart.applyCode("pot-figuier-204");
    expect(applied.ok).toBe(true);
    if (!applied.ok) return;
    expect(applied.voucher).toEqual(makeVoucher("POT-FIGUIER-204", 200));
  });

  it("rejects a checkout without a valid email or postcode", () => {
    const parsed = checkoutSchema.safeParse({ ...buyer(), email: "non", zip: "29" });
    expect(parsed.success).toBe(false);
  });
});

function buyer() {
  return {
    firstName: "Camille",
    lastName: "Le Gall",
    email: "camille@example.com",
    address1: "12 rue du Port",
    zip: "29100",
    city: "Douarnenez",
    country: "France" as const,
  };
}
