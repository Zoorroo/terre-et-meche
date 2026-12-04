import type { Order } from "@/domain/types";

export const sampleOrder: Order = {
  number: "TM-2048",
  createdAt: "2026-11-02T10:00:00.000Z",
  email: "camille@example.com",
  buyerName: "Camille Le Gall",
  address: "12 rue du Port, 29100 Douarnenez, France",
  lines: [
    {
      title: "Bougie Figuier",
      variantTitle: "Terre cuite / Pot 180 ml · 45 h",
      quantity: 1,
      unitPrice: 2800,
      isDeposit: false,
    },
    {
      title: "Consigne",
      variantTitle: "Pot · Bougie Figuier",
      quantity: 1,
      unitPrice: 200,
      isDeposit: true,
    },
  ],
  returnCodes: [{ code: "POT-2048-1", cents: 200, label: "Bougie Figuier" }],
  subtotal: 2800,
  deposit: 200,
  discount: 0,
  total: 3000,
  voucherCode: null,
};
