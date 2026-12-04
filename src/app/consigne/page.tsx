import type { Metadata } from "next";
import Link from "next/link";

import { formatMoney } from "@/domain/format";
import { cartErrorMessage } from "@/domain/messages";
import { demoReturnCodes } from "@/data/returns";
import { firstParam } from "@/lib/site";
import { redeemCode } from "@/server/actions";
import { getCart, storeMode } from "@/server/store";

export const metadata: Metadata = {
  title: "Consigne des pots",
  description: "Rapportez un pot en grès Terre & Mèche et recevez un bon du montant de la consigne.",
  alternates: { canonical: "/consigne" },
};

export default async function ConsignePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const cart = await getCart();
  const query = await searchParams;
  const error = cartErrorMessage(firstParam(query.erreur));
  const ok = firstParam(query.ok) === "1" && cart.voucher;

  return (
    <main className="px-[18px] py-12 md:px-12">
      <p className="text-xs tracking-[0.14em] uppercase text-muted">Pots consignés</p>
      <h1 className="mt-3 max-w-3xl font-serif text-5xl leading-none font-normal md:text-6xl">Rapporter un pot.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
        Les bougies sont coulées dans des pots en grès. La consigne, 2 €, est une ligne du panier. Quand le pot est vide,
        il revient — au marché du samedi ou avec le code reçu dans la commande.
      </p>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {[
          ["01", "Acheter", "La bougie et la consigne partent ensemble. Le code de retour est sur la confirmation et dans l’e-mail."],
          ["02", "Rapporter", "Pot lavé, sans fêlure. Au stand, ou en saisissant le code ici."],
          ["03", "Reprendre", "Un bon du même montant s’applique au panier suivant. Il ne se réutilise pas."],
        ].map(([step, title, text]) => (
          <li key={step} className="border-t border-line pt-4">
            <p className="text-xs tracking-[0.14em] text-muted">{step}</p>
            <h2 className="mt-2 font-serif text-2xl font-normal">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </li>
        ))}
      </ol>

      {storeMode() === "shopify" ? (
        <p className="mt-10 max-w-xl text-sm text-muted">
          Boutique Shopify branchée : le bon de consigne se crée côté Admin (carte cadeau), puis s’applique sur la caisse.
          Cette page reste le mode d’emploi.
        </p>
      ) : (
        <form action={redeemCode} noValidate className="mt-10 max-w-lg">
          <label htmlFor="code-pot" className="text-sm font-semibold">
            Code inscrit sous le pot
          </label>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <input
              id="code-pot"
              name="code"
              autoComplete="off"
              className="flex-1 rounded-full border border-line bg-foam px-4 py-3"
              aria-describedby="code-aide"
            />
            <button type="submit" className="rounded-full bg-green px-6 py-3 text-sm font-semibold text-sand">
              Obtenir le bon
            </button>
          </div>
          <p id="code-aide" className="mt-3 text-sm text-muted">
            Pour essayer : {demoReturnCodes.map((item) => item.code).join(", ")}.
          </p>
          {error ? (
            <p role="alert" className="mt-3 text-sm text-clay-deep">
              {error}
            </p>
          ) : null}
          {ok ? (
            <p role="status" className="mt-4 rounded-lg border border-line bg-foam p-4">
              Bon <strong>{cart.voucher?.code}</strong> de {formatMoney(cart.voucher?.cents ?? 0)}. Il est déjà dans le{" "}
              <Link href="/panier" className="underline">
                panier
              </Link>
              .
            </p>
          ) : null}
        </form>
      )}
    </main>
  );
}
