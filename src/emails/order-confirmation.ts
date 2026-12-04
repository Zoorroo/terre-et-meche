import { createElement, type CSSProperties, type ReactNode } from "react";
import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "react-email";

import { formatMoney } from "@/domain/format";
import type { Order } from "@/domain/types";

const sand = "#efe7dc";
const green = "#24352b";
const muted = "#5e5950";
const rule = "#ddd2c2";

function node(type: typeof Text, props: { style?: CSSProperties } | null, ...children: ReactNode[]) {
  return createElement(type, props, ...children);
}

export function OrderConfirmationContent({ order }: { order: Order }) {
  const firstName = order.buyerName.split(" ")[0] || order.buyerName;
  return createElement(
    "div",
    null,
    node(Text, { style: { margin: 0, fontSize: "28px", fontFamily: "Georgia, serif", color: sand, backgroundColor: green, padding: "28px 32px" } }, "Terre & Mèche"),
    node(
      Text,
      { style: { margin: 0, fontSize: "12px", letterSpacing: "0.12em", textTransform: "uppercase", color: sand, backgroundColor: green, padding: "0 32px 28px" } },
      "Douarnenez",
    ),
    createElement(
      Heading,
      { as: "h2", style: { fontWeight: 400, fontSize: "32px", margin: "24px 0 12px", color: green } },
      "Votre commande est réservée.",
    ),
    node(
      Text,
      { style: { fontSize: "16px", lineHeight: "1.6", margin: "0 0 8px", color: green } },
      `Bonjour ${firstName}, merci. La commande ${order.number} est confirmée. Ceci est un e-mail de démonstration : aucun paiement n’a été pris.`,
    ),
    node(Text, { style: { fontSize: "14px", color: muted, margin: "0 0 20px" } }, order.address),
    ...order.lines.map((item) =>
      createElement(
        Section,
        { key: `${item.title}-${item.variantTitle}`, style: { borderTop: `1px solid ${rule}` } },
        node(Text, { style: { fontSize: "15px", margin: "12px 0 0", color: green } }, `${item.title} · ${item.variantTitle}`),
        node(Text, { style: { fontSize: "14px", color: muted, margin: "2px 0 12px" } }, `${item.quantity} × ${formatMoney(item.unitPrice)}`),
      ),
    ),
    createElement(Hr, { style: { borderColor: rule, margin: "8px 0 16px" } }),
    node(Text, { style: { fontSize: "16px", margin: 0, color: green } }, `Total ${formatMoney(order.total)}`),
    order.returnCodes.length > 0
      ? createElement(
          Section,
          { style: { marginTop: "24px" } },
          createElement(Heading, { as: "h2", style: { fontWeight: 400, fontSize: "22px", color: green } }, "Rapporter le pot"),
          ...order.returnCodes.map((code) =>
            createElement(
              Text,
              { key: code.code, style: { fontSize: "15px", margin: "4px 0", color: green } },
              `${code.code} · ${code.label} · ${formatMoney(code.cents)}`,
            ),
          ),
          node(
            Text,
            { style: { fontSize: "14px", color: muted, lineHeight: "1.5" } },
            "Quand le pot est vide, saisissez ce code sur la page consigne. Le bon vaut le montant déposé.",
          ),
        )
      : null,
    node(Text, { style: { fontSize: "12px", color: muted, textAlign: "center", marginTop: "20px" } }, "Atelier fictif · Douarnenez · e-mail de démonstration"),
  );
}

export function OrderConfirmationEmail({ order }: { order: Order }) {
  return createElement(
    Html,
    { lang: "fr" },
    createElement(Head),
    createElement(Preview, null, `Commande ${order.number} confirmée — Terre & Mèche`),
    createElement(
      Body,
      { style: { backgroundColor: sand, margin: 0, fontFamily: "Georgia, 'Times New Roman', serif" } },
      createElement(
        Container,
        { style: { maxWidth: "560px", margin: "0 auto", padding: "32px 16px 48px" } },
        createElement(OrderConfirmationContent, { order }),
      ),
    ),
  );
}
