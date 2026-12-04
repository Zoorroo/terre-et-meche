import type { Metadata } from "next";
import Link from "next/link";

import { formatDate, formatMoney } from "@/domain/format";
import { firstParam } from "@/lib/site";
import { getOrders } from "@/server/store";

export const metadata: Metadata = {
  title: "Commande confirmée",
  robots: { index: false, follow: false },
};

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const numero = firstParam((await searchParams).numero);
  const order = (await getOrders()).find((item) => item.number === numero);

  return (
    <main className="px-[18px] py-12 md:px-12">
      <p className="text-xs tracking-[0.14em] uppercase text-muted">Mode démonstration</p>
      <h1 className="mt-3 font-serif text-5xl font-normal">Merci.</h1>
      {order ? (
        <>
          <p className="mt-4 max-w-xl leading-relaxed">
            La commande <strong>{order.number}</strong> est enregistrée dans ce navigateur, le {formatDate(order.createdAt)}. Rien
            n’a été débité.
          </p>
          <p className="mt-2 text-muted">
            {order.buyerName} · {order.email}
            <br />
            {order.address}
          </p>
          <ul className="mt-8 max-w-lg divide-y divide-line border-y border-line">
            {order.lines.map((line) => (
              <li key={`${line.title}-${line.variantTitle}`} className="flex justify-between gap-4 py-3 text-sm">
                <span>
                  {line.title}
                  <span className="block text-muted">{line.variantTitle}</span>
                </span>
                <span>
                  {line.quantity} × {formatMoney(line.unitPrice)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 font-semibold">Total {formatMoney(order.total)}</p>
          {order.returnCodes.length > 0 ? (
            <div className="mt-8 max-w-lg rounded-lg border border-line bg-foam p-5">
              <h2 className="font-serif text-2xl font-normal">Codes de retour des pots</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {order.returnCodes.map((code) => (
                  <li key={code.code}>
                    <strong>{code.code}</strong> · {code.label} · {formatMoney(code.cents)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted">
                Quand le pot est vide, saisissez le code sur la page consigne. Le bon s’applique au panier suivant.
              </p>
              <Link href="/consigne" className="mt-3 inline-block text-sm underline">
                Rapporter un pot
              </Link>
            </div>
          ) : null}
          <p className="mt-8">
            <Link href={`/emails/confirmation?numero=${encodeURIComponent(order.number)}`} className="underline">
              Voir l’e-mail de confirmation
            </Link>
          </p>
        </>
      ) : (
        <p className="mt-4 max-w-lg text-muted">Cette commande n’est pas dans ce navigateur.</p>
      )}
      <Link href="/" className="mt-8 inline-flex rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
        Continuer
      </Link>
    </main>
  );
}
