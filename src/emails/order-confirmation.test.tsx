import { createElement } from "react";
import { render } from "react-email";
import { describe, expect, it } from "vitest";

import { sampleOrder } from "@/data/sample-order";
import { OrderConfirmationEmail } from "@/emails/order-confirmation";

describe("order confirmation email", () => {
  it("renders the order number, the deposit, and the return code", async () => {
    const html = await render(createElement(OrderConfirmationEmail, { order: sampleOrder }));
    expect(html).toContain("TM-2048");
    expect(html).toContain("Consigne");
    expect(html).toContain("POT-2048-1");
    expect(html).toContain("Terre");
  });
});
