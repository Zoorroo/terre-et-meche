import type { Buyer, CartView, Order, ReturnCode, Voucher } from "@/domain/types";

export function createOrderNumber(now = new Date(), salt = ""): string {
  const digits = `${now.getTime()}${salt}`.slice(-6);
  return `TM-${digits}`;
}

export function makeVoucher(jarCode: string, cents: number): Voucher {
  let hash = 0;
  for (const char of jarCode) hash = (Math.imul(hash, 33) + char.charCodeAt(0)) >>> 0;
  const code = `BON-${(hash % 0x10000).toString(16).toUpperCase().padStart(4, "0")}`;
  return { code, cents, jarCode };
}

export function buildOrder(input: {
  cart: CartView;
  buyer: Buyer;
  number: string;
  now: Date;
}): Order {
  const returnCodes: ReturnCode[] = [];
  const lines = input.cart.lines.map((line) => {
    if (line.isDeposit) {
      const digits = input.number.replace(/^TM-/, "");
      returnCodes.push({
        code: `POT-${digits}-${returnCodes.length + 1}`,
        cents: line.lineTotal,
        label: line.variantTitle.replace(/^Pot · /, ""),
      });
    }
    return {
      title: line.productTitle,
      variantTitle: line.variantTitle,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      isDeposit: line.isDeposit,
    };
  });

  return {
    number: input.number,
    createdAt: input.now.toISOString(),
    email: input.buyer.email,
    buyerName: `${input.buyer.firstName} ${input.buyer.lastName}`,
    address: `${input.buyer.address1}, ${input.buyer.zip} ${input.buyer.city}, ${input.buyer.country}`,
    lines,
    returnCodes,
    subtotal: input.cart.totals.subtotal,
    deposit: input.cart.totals.deposit,
    discount: input.cart.totals.discount,
    total: input.cart.totals.total,
    voucherCode: input.cart.voucher && input.cart.totals.discount > 0 ? input.cart.voucher.code : null,
  };
}
