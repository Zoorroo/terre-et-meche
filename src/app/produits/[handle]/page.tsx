import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/json-ld";
import { ProductPurchase } from "@/components/product-purchase";
import { findVariant, quantityFromParam, selectionFromParams } from "@/domain/catalogue";
import { cartErrorMessage } from "@/domain/messages";
import { firstParam, siteUrl } from "@/lib/site";
import { getCatalog } from "@/server/store";

type Params = { handle: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { handle } = await params;
  const product = await (await getCatalog()).getProduct(handle);
  if (!product) return { title: "Pièce" };
  return {
    title: product.seo.title,
    description: product.seo.description,
    alternates: { canonical: `/produits/${product.handle}` },
  };
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { handle } = await params;
  const product = await (await getCatalog()).getProduct(handle);
  if (!product) notFound();
  const query = await searchParams;
  const selection = selectionFromParams(product, {
    emai: firstParam(query.emai),
    taille: firstParam(query.taille),
    format: firstParam(query.format),
    composition: firstParam(query.composition),
  });
  const variant = findVariant(product, selection) ?? product.variants[0];
  if (!variant) notFound();
  const max = variant.availableForSale ? variant.quantityAvailable : 0;
  const quantity = quantityFromParam(firstParam(query.quantite), product.pieceUnique ? Math.min(1, max) : max);
  const offers = product.variants.map((item) => ({
    "@type": "Offer",
    sku: item.sku,
    price: (item.price.amount / 100).toFixed(2),
    priceCurrency: "EUR",
    availability:
      item.availableForSale && item.quantityAvailable > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    url: `${siteUrl()}/produits/${product.handle}`,
  }));

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
          description: product.description,
          sku: variant.sku,
          brand: { "@type": "Brand", name: "Terre & Mèche" },
          category: product.productType,
          offers,
        }}
      />
      <ProductPurchase
        product={product}
        variant={variant}
        selection={selection}
        quantity={quantity}
        added={firstParam(query.ajoute) === "1"}
        error={cartErrorMessage(firstParam(query.erreur))}
      />
    </main>
  );
}
