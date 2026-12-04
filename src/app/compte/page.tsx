import type { Metadata } from "next";
import Link from "next/link";

import { formatDate, formatMoney } from "@/domain/format";
import { getOrders, storeMode } from "@/server/store";

export const metadata: Metadata = {
  title: "Compte",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const orders = await getOrders();
  const shopify = storeMode() === "shopify";
  return (
    <main className="px-[18px] py-12 md:px-12">
      <h1 className="font-serif text-5xl font-normal">Compte</h1>
      <p className="mt-4 max-w-xl leading-relaxed text-muted">
        {shopify
          ? "Les comptes clients et le suivi de commande sont ceux de Shopify. Cette page ne crée pas de session."
          : "Pas de compte en mode démo. Les commandes confirmées dans ce navigateur sont listées ici, et nulle part ailleurs."}
      </p>
      {orders.length === 0 ? (
        <p className="mt-8">
          Aucune commande pour l’instant. <Link href="/collections/bougies">Voir les bougies</Link>
        </p>
      ) : (
        <ul className="mt-8 max-w-2xl divide-y divide-line border-t border-line">
          {orders.map((order) => (
            <li key={order.number} className="py-4">
              <Link href={`/commande/confirmation?numero=${encodeURIComponent(order.number)}`} className="font-serif text-2xl">
                {order.number}
              </Link>
              <p className="text-sm text-muted">
                {formatDate(order.createdAt)} · {formatMoney(order.total)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
