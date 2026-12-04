import type { Metadata } from "next";
import Link from "next/link";

import { formatMoney } from "@/domain/format";
import { cartErrorMessage } from "@/domain/messages";
import { firstParam } from "@/lib/site";
import { placeOrder } from "@/server/actions";
import { readFlash } from "@/server/session";
import { getCart, storeMode } from "@/server/store";

export const metadata: Metadata = {
  title: "Commande",
  robots: { index: false, follow: false },
};

const fields = [
  ["firstName", "Prénom", "given-name"],
  ["lastName", "Nom", "family-name"],
  ["email", "E-mail", "email"],
  ["address1", "Adresse", "street-address"],
  ["zip", "Code postal", "postal-code"],
  ["city", "Ville", "address-level2"],
] as const;

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (storeMode() === "shopify") {
    return (
      <main className="px-[18px] py-12 md:px-12">
        <h1 className="font-serif text-5xl font-normal">Commande</h1>
        <p className="mt-4 max-w-lg text-muted">Le paiement se termine sur la caisse Shopify.</p>
        <Link href="/panier" className="mt-6 inline-flex rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
          Retour au panier
        </Link>
      </main>
    );
  }

  const cart = await getCart();
  const flash = await readFlash();
  const query = await searchParams;
  const error = cartErrorMessage(firstParam(query.erreur));

  return (
    <main className="px-[18px] py-10 md:px-12 md:py-14">
      <h1 className="font-serif text-5xl font-normal">Commande</h1>
      <p className="mt-3 max-w-xl text-muted">Aucun paiement. La confirmation reste dans ce navigateur.</p>
      {error ? (
        <p role="alert" className="mt-4 text-clay-deep">
          {error}
        </p>
      ) : null}
      {cart.lines.length === 0 ? (
        <p className="mt-8">
          Le panier est vide. <Link href="/collections/ceramique">Choisir une pièce</Link>
        </p>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
          <form action={placeOrder} noValidate className="grid gap-4">
            {fields.map(([name, label, autoComplete]) => {
              const message = flash?.fieldErrors[name];
              const fieldId = `checkout-${name}`;
              return (
                <div key={name}>
                  <label htmlFor={fieldId} className="mb-1.5 block text-sm">
                    {label}
                  </label>
                  <input
                    id={fieldId}
                    name={name}
                    type={name === "email" ? "email" : "text"}
                    autoComplete={autoComplete}
                    defaultValue={flash?.values[name] ?? ""}
                    aria-invalid={message ? true : undefined}
                    aria-describedby={message ? `${fieldId}-error` : undefined}
                    className="w-full rounded-full border border-line bg-foam px-4 py-3"
                  />
                  {message ? (
                    <p id={`${fieldId}-error`} className="mt-1 text-sm text-clay-deep">
                      {message}
                    </p>
                  ) : null}
                </div>
              );
            })}
            <p className="text-sm text-muted">Pays : France</p>
            <button type="submit" className="mt-2 rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
              Confirmer la commande
            </button>
          </form>
          <aside className="rounded-lg border border-line bg-foam p-6">
            <h2 className="font-serif text-2xl font-normal">Votre sélection</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {cart.lines.map((line) => (
                <li key={line.id} className="flex justify-between gap-4">
                  <span>
                    {line.productTitle}
                    <span className="text-muted"> × {line.quantity}</span>
                  </span>
                  <span>{formatMoney(line.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between border-t border-line pt-3 font-semibold">
              <span>Total</span>
              <span>{formatMoney(cart.totals.total)}</span>
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
