import { findVariantById, maxPurchasable } from "@/domain/catalogue";
import {
  CONSIGNE_VARIANT_ID,
  type CartLineView,
  type CartView,
  type Product,
  type SlimCart,
  type SlimLine,
  type Voucher,
} from "@/domain/types";

export function emptyCart(): SlimCart {
  return { id: "demo", lines: [] };
}

export function attribute(line: SlimLine, key: string): string | null {
  return line.attributes.find((item) => item.key === key)?.value ?? null;
}

export function isConsigneLine(line: Pick<SlimLine, "merchandiseId" | "attributes">): boolean {
  return (
    line.merchandiseId === CONSIGNE_VARIANT_ID ||
    line.attributes.some((item) => item.key === "kind" && item.value === "consigne")
  );
}

export function lineId(merchandiseId: string, parent: string | null): string {
  return parent ? `line:${merchandiseId}:${parent}` : `line:${merchandiseId}`;
}

export function syncDeposit(lines: readonly SlimLine[], products: readonly Product[]): SlimLine[] {
  const goods = lines.filter((line) => !isConsigneLine(line));
  const deposits: SlimLine[] = [];
  for (const line of goods) {
    const located = findVariantById(products, line.merchandiseId);
    if (!located || located.variant.depositCents <= 0) continue;
    deposits.push({
      id: lineId(CONSIGNE_VARIANT_ID, line.merchandiseId),
      merchandiseId: CONSIGNE_VARIANT_ID,
      quantity: line.quantity,
      attributes: [
        { key: "kind", value: "consigne" },
        { key: "parent", value: line.merchandiseId },
        { key: "pour", value: located.product.title },
      ],
    });
  }
  return [...goods, ...deposits];
}

export function addItem(
  cart: SlimCart,
  products: readonly Product[],
  variantId: string,
  quantity: number,
): { ok: true; cart: SlimCart } | { ok: false; code: "missing" | "soldout" | "unique" | "stock" | "consigne"; cart: SlimCart } {
  if (variantId === CONSIGNE_VARIANT_ID) return { ok: false, code: "consigne", cart };
  const located = findVariantById(products, variantId);
  if (!located || located.product.hidden) return { ok: false, code: "missing", cart };
  const cap = maxPurchasable(located.product, located.variant);
  if (cap <= 0) return { ok: false, code: "soldout", cart };
  const existing = cart.lines.find((line) => line.merchandiseId === variantId && !isConsigneLine(line));
  const nextQuantity = (existing?.quantity ?? 0) + quantity;
  if (nextQuantity > cap) {
    return { ok: false, code: located.product.pieceUnique ? "unique" : "stock", cart };
  }
  const goods = cart.lines.filter((line) => !isConsigneLine(line) && line.merchandiseId !== variantId);
  goods.push({
    id: lineId(variantId, null),
    merchandiseId: variantId,
    quantity: nextQuantity,
    attributes: [],
  });
  return { ok: true, cart: { ...cart, lines: syncDeposit(goods, products) } };
}

export function updateItem(
  cart: SlimCart,
  products: readonly Product[],
  lineIdToUpdate: string,
  quantity: number,
): { ok: true; cart: SlimCart } | { ok: false; code: "missing" | "consigne" | "unique" | "stock"; cart: SlimCart } {
  const line = cart.lines.find((item) => item.id === lineIdToUpdate);
  if (!line) return { ok: false, code: "missing", cart };
  if (isConsigneLine(line)) return { ok: false, code: "consigne", cart };
  if (quantity <= 0) return { ok: true, cart: removeLine(cart, lineIdToUpdate) };
  const located = findVariantById(products, line.merchandiseId);
  if (!located) return { ok: false, code: "missing", cart };
  const cap = maxPurchasable(located.product, located.variant);
  if (quantity > cap) return { ok: false, code: located.product.pieceUnique ? "unique" : "stock", cart };
  const goods = cart.lines
    .filter((item) => !isConsigneLine(item))
    .map((item) => (item.id === line.id ? { ...item, quantity } : item));
  return { ok: true, cart: { ...cart, lines: syncDeposit(goods, products) } };
}

export function removeLine(cart: SlimCart, lineIdToRemove: string): SlimCart {
  const target = cart.lines.find((line) => line.id === lineIdToRemove);
  if (!target) return cart;
  const parentId = isConsigneLine(target) ? attribute(target, "parent") : target.merchandiseId;
  const lines = cart.lines.filter((line) => {
    if (line.id === lineIdToRemove) return false;
    if (parentId && attribute(line, "parent") === parentId) return false;
    if (parentId && line.merchandiseId === parentId && isConsigneLine(target)) return false;
    return true;
  });
  return { ...cart, lines };
}

export function hydrate(
  cart: SlimCart,
  products: readonly Product[],
  voucher: Voucher | null,
  checkoutUrl: string | null = null,
): CartView {
  const goods: CartLineView[] = [];
  const deposits: CartLineView[] = [];

  for (const line of cart.lines) {
    const located = findVariantById(products, line.merchandiseId);
    if (!located) continue;
    const parentId = attribute(line, "parent");
    const parent = parentId ? findVariantById(products, parentId) : undefined;
    const deposit = isConsigneLine(line);
    const unitPrice = deposit ? (parent?.variant.depositCents ?? located.variant.price.amount) : located.variant.price.amount;
    const maxQuantity = deposit
      ? line.quantity
      : maxPurchasable(located.product, located.variant);
    const view: CartLineView = {
      id: line.id,
      merchandiseId: line.merchandiseId,
      productHandle: located.product.handle,
      productTitle: deposit ? "Consigne" : located.product.title,
      variantTitle: deposit ? `Pot · ${attribute(line, "pour") ?? parent?.product.title ?? "grès"}` : located.variant.title,
      quantity: line.quantity,
      unitPrice,
      lineTotal: unitPrice * line.quantity,
      media: located.variant.media,
      pieceUnique: located.product.pieceUnique,
      isDeposit: deposit,
      parentMerchandiseId: parentId,
      maxQuantity,
    };
    if (deposit) deposits.push(view);
    else goods.push(view);
  }

  const lines: CartLineView[] = [];
  for (const line of goods) {
    lines.push(line);
    const deposit = deposits.find((item) => item.parentMerchandiseId === line.merchandiseId);
    if (deposit) lines.push(deposit);
  }

  const subtotal = goods.reduce((sum, line) => sum + line.lineTotal, 0);
  const deposit = deposits.reduce((sum, line) => sum + line.lineTotal, 0);
  const discount = Math.min(voucher?.cents ?? 0, subtotal + deposit);
  return {
    id: cart.id,
    checkoutUrl,
    lines,
    totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
    totals: {
      subtotal,
      deposit,
      discount,
      total: subtotal + deposit - discount,
    },
    voucher,
  };
}
