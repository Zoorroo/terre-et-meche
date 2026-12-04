import { createElement } from "react";
import { render } from "react-email";

import { sampleOrder } from "@/data/sample-order";
import { OrderConfirmationEmail } from "@/emails/order-confirmation";
import { getOrders } from "@/server/store";

export async function GET(request: Request) {
  const numero = new URL(request.url).searchParams.get("numero");
  const order = (numero && (await getOrders()).find((item) => item.number === numero)) || sampleOrder;
  const html = await render(createElement(OrderConfirmationEmail, { order }));
  return new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
