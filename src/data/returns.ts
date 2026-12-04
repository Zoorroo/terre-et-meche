import type { ReturnCode } from "@/domain/types";

/** Historical demo returns, so the consigne flow works before a local order exists. */
export const demoReturnCodes: readonly ReturnCode[] = [
  { code: "POT-FIGUIER-204", cents: 200, label: "Bougie Figuier" },
  { code: "POT-GENET-118", cents: 200, label: "Bougie Genêt" },
  { code: "POT-BOIS-077", cents: 200, label: "Bougie Bois flotté" },
];

export function findKnownReturn(code: string, orders: readonly { returnCodes: readonly ReturnCode[] }[]): ReturnCode | undefined {
  const normalized = code.trim().toUpperCase();
  const seeded = demoReturnCodes.find((item) => item.code === normalized);
  if (seeded) return seeded;
  for (const order of orders) {
    const match = order.returnCodes.find((item) => item.code === normalized);
    if (match) return match;
  }
  return undefined;
}
