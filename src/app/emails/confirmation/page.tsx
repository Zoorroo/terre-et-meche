import type { Metadata } from "next";
import Link from "next/link";

import { sampleOrder } from "@/data/sample-order";
import { OrderConfirmationContent } from "@/emails/order-confirmation";
import { firstParam } from "@/lib/site";
import { getOrders } from "@/server/store";

export const metadata: Metadata = {
  title: "Aperçu de l’e-mail",
  robots: { index: false, follow: false },
};

export default async function EmailPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const numero = firstParam((await searchParams).numero);
  const order = (numero && (await getOrders()).find((item) => item.number === numero)) || sampleOrder;
  const sample = order.number === sampleOrder.number;
  return (
    <main className="px-[18px] py-10 md:px-12">
      <h1 className="font-serif text-4xl font-normal">Aperçu de l’e-mail</h1>
      <p className="mt-3 max-w-xl text-sm text-muted">
        {sample
          ? "Commande d’exemple, pour voir le modèle sans passer commande."
          : `Modèle rempli avec la commande ${order.number}.`}{" "}
        <Link href={`/emails/confirmation/raw${numero ? `?numero=${encodeURIComponent(numero)}` : ""}`}>HTML brut</Link>
      </p>
      <div className="mt-8 max-w-[640px]">
        <OrderConfirmationContent order={order} />
      </div>
    </main>
  );
}
