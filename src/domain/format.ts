export function money(cents: number): { amount: number; currencyCode: "EUR" } {
  return { amount: cents, currencyCode: "EUR" };
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(iso));
}

/** Storefront API prices are decimal strings ("68.00"). Keep cents exact. */
export function decimalToCents(amount: string): number {
  const negative = amount.trim().startsWith("-");
  const [wholeRaw = "0", fracRaw = ""] = amount.trim().replace("-", "").split(".");
  const whole = Number(wholeRaw);
  const frac = Number((fracRaw + "00").slice(0, 2));
  if (!Number.isFinite(whole) || !Number.isFinite(frac)) return 0;
  const cents = whole * 100 + frac;
  return negative ? -cents : cents;
}
