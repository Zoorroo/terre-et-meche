import type { Metadata } from "next";
import Link from "next/link";

import { MediaView } from "@/components/media-view";
import { formatMoney } from "@/domain/format";
import { cartErrorMessage } from "@/domain/messages";
import { firstParam } from "@/lib/site";
import { changeQuantity, payOnShopify, redeemCode, removeLineAction, removeVoucherAction } from "@/server/actions";
import { getCart, storeMode } from "@/server/store";

export const metadata: Metadata = {
  title: "Panier",
  robots: { index: false, follow: false },
};

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const cart = await getCart();
  const query = await searchParams;
  const error = cartErrorMessage(firstParam(query.erreur));
  const shopify = storeMode() === "shopify";

  return (
    <main className="px-[18px] py-10 md:px-12 md:py-14">
      <h1 className="font-serif text-5xl font-normal">Panier</h1>
      {error ? (
        <p role="alert" className="mt-4 max-w-xl text-clay-deep">
          {error}
        </p>
      ) : null}
      {firstParam(query.ok) === "1" && cart.voucher ? (
        <p role="status" className="mt-4 text-sm">
          Bon {cart.voucher.code} appliqué.
        </p>
      ) : null}
      {cart.lines.length === 0 ? (
        <div className="mt-8">
          <p className="text-muted">Votre panier est vide.</p>
          <Link href="/collections/ceramique" className="mt-6 inline-flex rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
            Voir la céramique
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[3fr_2fr]">
          <ul className="border-t border-line">
            {cart.lines.map((line) =>
              line.isDeposit ? (
                <li key={line.id} className="border-b border-line py-3 pl-[104px] text-sm text-muted">
                  {line.productTitle} · {line.variantTitle} · {formatMoney(line.lineTotal)}
                </li>
              ) : (
                <li key={line.id} className="grid grid-cols-[88px_1fr] gap-4 border-b border-line py-5">
                  <div className="relative aspect-square overflow-hidden rounded-md">
                    <MediaView media={line.media} decorative />
                  </div>
                  <div>
                    <Link href={`/produits/${line.productHandle}`} className="font-serif text-2xl">
                      {line.productTitle}
                    </Link>
                    <p className="mt-1 text-sm text-muted">{line.variantTitle}</p>
                    <p className="mt-2">{formatMoney(line.lineTotal)}</p>
                    {line.maxQuantity === 0 ? (
                      <p role="alert" className="mt-2 text-sm text-clay-deep">
                        Cette pièce n’est plus disponible.
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <form action={changeQuantity}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <input type="hidden" name="quantity" value={line.quantity - 1} />
                        <button
                          type="submit"
                          className="rounded-full border border-green px-3 py-2 disabled:opacity-40"
                          aria-label={`Diminuer la quantité de ${line.productTitle}`}
                          disabled={line.quantity <= 1}
                        >
                          −
                        </button>
                      </form>
                      <span aria-live="polite">{line.quantity}</span>
                      <form action={changeQuantity}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <input type="hidden" name="quantity" value={line.quantity + 1} />
                        <button
                          type="submit"
                          className="rounded-full border border-green px-3 py-2 disabled:opacity-40"
                          aria-label={`Augmenter la quantité de ${line.productTitle}`}
                          disabled={line.quantity >= line.maxQuantity}
                        >
                          +
                        </button>
                      </form>
                      <form action={removeLineAction}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <button type="submit" className="text-sm underline">
                          Retirer
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ),
            )}
          </ul>
          <aside className="rounded-lg border border-line bg-foam p-6">
            <h2 className="font-serif text-2xl font-normal">Récapitulatif</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt>Sous-total</dt>
                <dd>{formatMoney(cart.totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Consigne</dt>
                <dd>{formatMoney(cart.totals.deposit)}</dd>
              </div>
              {cart.totals.discount > 0 ? (
                <div className="flex justify-between">
                  <dt>Bon {cart.voucher?.code}</dt>
                  <dd>−{formatMoney(cart.totals.discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatMoney(cart.totals.total)}</dd>
              </div>
            </dl>
            {shopify ? (
              <form action={payOnShopify} className="mt-6">
                <button type="submit" className="w-full rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
                  Payer sur Shopify
                </button>
              </form>
            ) : (
              <Link href="/commande" className="mt-6 inline-flex w-full justify-center rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
                Passer la commande
              </Link>
            )}
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {shopify
                ? "Le paiement et l’adresse sont demandés sur la caisse Shopify. Le stock des pièces uniques est revérifié avant la redirection."
                : "Mode démonstration : aucun paiement n’est réalisé. Le stock des pièces uniques est revérifié au moment de confirmer."}
            </p>
            {cart.voucher ? (
              <form action={removeVoucherAction} className="mt-4">
                <button type="submit" className="text-sm underline">
                  Retirer le bon {cart.voucher.code}
                </button>
              </form>
            ) : shopify ? null : (
              <form action={redeemCode} className="mt-5 grid gap-2">
                <input type="hidden" name="next" value="panier" />
                <label htmlFor="code-panier" className="text-sm">
                  Code pot consigné
                </label>
                <div className="flex gap-2">
                  <input
                    id="code-panier"
                    name="code"
                    className="min-w-0 flex-1 rounded-full border border-line bg-sand px-4 py-2 text-sm"
                    autoComplete="off"
                  />
                  <button type="submit" className="rounded-full border border-green px-4 py-2 text-sm">
                    Appliquer
                  </button>
                </div>
              </form>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
