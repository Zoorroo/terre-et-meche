"use server";

import { redirect } from "next/navigation";

import { checkoutSchema, fieldErrors, returnCodeSchema } from "@/domain/schemas";
import { clearFlash, writeFlash } from "@/server/session";
import {
  addToCart,
  applyReturnCode,
  assertCheckoutReady,
  clearReturnVoucher,
  getCheckoutUrl,
  placeDemoOrder,
  removeCartLine,
  storeMode,
  updateCartLine,
} from "@/server/store";

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function productPath(formData: FormData, extra?: Record<string, string>): string {
  const params = new URLSearchParams();
  for (const key of ["emai", "taille", "format", "composition", "quantite"]) {
    const value = str(formData, key);
    if (value) params.set(key, value);
  }
  if (extra) {
    for (const [key, value] of Object.entries(extra)) params.set(key, value);
  }
  const query = params.toString();
  const handle = str(formData, "handle");
  return query ? `/produits/${handle}?${query}` : `/produits/${handle}`;
}

export async function addProduct(formData: FormData): Promise<void> {
  const quantity = Number(str(formData, "quantity") || "1");
  const result = await addToCart(str(formData, "variantId"), Number.isInteger(quantity) ? quantity : 1);
  if (!result.ok) redirect(productPath(formData, { erreur: result.code }));
  redirect(productPath(formData, { ajoute: "1" }));
}

export async function changeQuantity(formData: FormData): Promise<void> {
  const quantity = Number(str(formData, "quantity"));
  const result = await updateCartLine(str(formData, "lineId"), quantity);
  if (!result.ok) redirect(`/panier?erreur=${result.code}`);
  redirect("/panier");
}

export async function removeLineAction(formData: FormData): Promise<void> {
  await removeCartLine(str(formData, "lineId"));
  redirect("/panier");
}

export async function redeemCode(formData: FormData): Promise<void> {
  const back = str(formData, "next") === "panier" ? "/panier" : "/consigne";
  const parsed = returnCodeSchema.safeParse({ code: str(formData, "code") });
  if (!parsed.success) redirect(`${back}?erreur=voucher`);
  const result = await applyReturnCode(parsed.data.code);
  if (!result.ok) redirect(`${back}?erreur=voucher`);
  redirect(`${back}?ok=1`);
}

export async function removeVoucherAction(): Promise<void> {
  await clearReturnVoucher();
  redirect("/panier");
}

export async function payOnShopify(): Promise<void> {
  if (storeMode() !== "shopify") redirect("/commande");
  const ready = await assertCheckoutReady();
  if (!ready.ok) redirect(`/panier?erreur=${ready.code}`);
  const url = await getCheckoutUrl();
  if (!url) redirect("/panier?erreur=empty");
  redirect(url);
}

export async function placeOrder(formData: FormData): Promise<void> {
  if (storeMode() === "shopify") redirect("/panier");
  const values = {
    firstName: str(formData, "firstName"),
    lastName: str(formData, "lastName"),
    email: str(formData, "email"),
    address1: str(formData, "address1"),
    zip: str(formData, "zip"),
    city: str(formData, "city"),
    country: "France" as const,
  };
  const parsed = checkoutSchema.safeParse(values);
  if (!parsed.success) {
    await writeFlash({ formError: null, fieldErrors: fieldErrors(parsed.error), values });
    redirect("/commande");
  }
  await clearFlash();
  const result = await placeDemoOrder(parsed.data);
  if (!result.ok) redirect(`/commande?erreur=${result.code}`);
  redirect(`/commande/confirmation?numero=${encodeURIComponent(result.order.number)}`);
}
