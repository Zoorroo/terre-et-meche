import { applyPurchases, checkCartStock } from "@/domain/catalogue";
import { addItem, emptyCart, hydrate, removeLine, updateItem } from "@/domain/cart";
import { buildOrder, makeVoucher } from "@/domain/order";
import { products as seedProducts } from "@/data/catalogue";
import { findKnownReturn } from "@/data/returns";
import type { Buyer, CartMutation, CartView, Order, SlimCart, Voucher } from "@/domain/types";

export type DemoState = {
  cart: SlimCart;
  voucher: Voucher | null;
  purchases: Record<string, number>;
  orders: Order[];
  redeemed: string[];
};

export function freshDemoState(): DemoState {
  return { cart: emptyCart(), voucher: null, purchases: {}, orders: [], redeemed: [] };
}

export class DemoCart {
  constructor(private state: DemoState) {}

  snapshot(): DemoState {
    return this.state;
  }

  private products() {
    return applyPurchases(seedProducts, this.state.purchases);
  }

  view(): CartView {
    return hydrate(this.state.cart, this.products(), this.state.voucher);
  }

  add(variantId: string, quantity: number): CartMutation {
    const result = addItem(this.state.cart, this.products(), variantId, quantity);
    if (!result.ok) return { ok: false, code: result.code, cart: this.view() };
    this.state = { ...this.state, cart: result.cart };
    return { ok: true, cart: this.view() };
  }

  update(lineId: string, quantity: number): CartMutation {
    const result = updateItem(this.state.cart, this.products(), lineId, quantity);
    if (!result.ok) return { ok: false, code: result.code, cart: this.view() };
    this.state = { ...this.state, cart: result.cart };
    return { ok: true, cart: this.view() };
  }

  remove(lineId: string): CartMutation {
    this.state = { ...this.state, cart: removeLine(this.state.cart, lineId) };
    return { ok: true, cart: this.view() };
  }

  clearVoucher(): CartView {
    this.state = { ...this.state, voucher: null };
    return this.view();
  }

  applyCode(rawCode: string): { ok: true; voucher: Voucher; cart: CartView } | { ok: false; code: "voucher"; cart: CartView } {
    const known = findKnownReturn(rawCode, this.state.orders);
    if (!known) return { ok: false, code: "voucher", cart: this.view() };
    if (this.state.redeemed.includes(known.code)) return { ok: false, code: "voucher", cart: this.view() };
    const voucher = makeVoucher(known.code, known.cents);
    this.state = { ...this.state, voucher };
    return { ok: true, voucher, cart: this.view() };
  }

  checkout(
    buyer: Buyer,
    number: string,
    now: Date,
  ): { ok: true; order: Order } | { ok: false; code: "empty" | "unique-sold" | "unavailable" | "missing" } {
    const cart = this.view();
    if (cart.lines.length === 0) return { ok: false, code: "empty" };
    const stock = checkCartStock(this.state.cart.lines, this.products());
    if (!stock.ok) return stock;
    const order = buildOrder({ cart, buyer, number, now });
    const purchases = { ...this.state.purchases };
    for (const line of cart.lines) {
      if (line.isDeposit) continue;
      purchases[line.merchandiseId] = (purchases[line.merchandiseId] ?? 0) + line.quantity;
    }
    const redeemed = [...this.state.redeemed];
    if (this.state.voucher && cart.totals.discount > 0) redeemed.push(this.state.voucher.jarCode);
    this.state = {
      cart: emptyCart(),
      voucher: null,
      purchases,
      orders: [order, ...this.state.orders].slice(0, 5),
      redeemed,
    };
    return { ok: true, order };
  }
}
