import Link from "next/link";

import { MediaView } from "@/components/media-view";
import { OPTION_QUERY, optionValue, productHref, stockMessage } from "@/domain/catalogue";
import { formatMoney } from "@/domain/format";
import { addProduct } from "@/server/actions";
import type { Product, Variant } from "@/domain/types";

function withOption(product: Product, selection: Record<string, string>, name: string, value: string, quantity: number) {
  return productHref(product.handle, { ...selection, [name]: value }, quantity);
}

export function ProductPurchase({
  product,
  variant,
  selection,
  quantity,
  added,
  error,
}: {
  product: Product;
  variant: Variant;
  selection: Record<string, string>;
  quantity: number;
  added: boolean;
  error: string | null;
}) {
  const max = product.pieceUnique
    ? Math.min(1, variant.availableForSale ? variant.quantityAvailable : 0)
    : variant.availableForSale
      ? variant.quantityAvailable
      : 0;
  const stock = stockMessage(product, variant);
  const glaze = optionValue(variant, "Émail");
  const galleryOption = product.options[0];
  const galleryValues = galleryOption
    ? product.variants.reduce<{ value: string; media: Variant["media"] }[]>((items, item) => {
        const value = optionValue(item, galleryOption.name);
        if (!value || items.some((entry) => entry.value === value)) return items;
        items.push({ value, media: item.media });
        return items;
      }, [])
    : [];
  const collectionHandle = product.collectionHandles[0] ?? "ceramique";
  const crumb = collectionHandle === "bougies" ? "Bougies" : collectionHandle === "coffrets" ? "Coffrets" : "Céramique";
  const typeCrumb =
    product.productType === "Vase" || product.productType === "Soliflore"
      ? "Vases"
      : product.productType === "Bol"
        ? "Bols"
        : product.productType === "Assiette"
          ? "Assiettes"
          : product.productType === "Pichet"
            ? "Pichets"
            : product.productType;
  const lead = product.description.split(/(?<=\.)\s+/).slice(0, 2).join(" ");

  return (
    <div className="grid gap-6 px-[18px] py-4 lg:grid-cols-[7fr_5fr] lg:gap-14 lg:px-12 lg:py-9">
      <div className="grid gap-4 lg:grid-cols-[90px_1fr]">
        <div className="order-2 flex gap-3 lg:order-none lg:flex-col">
          {galleryValues.map((item) => {
            const selected = galleryOption ? selection[galleryOption.name] === item.value : false;
            return (
              <Link
                key={item.value}
                href={galleryOption ? withOption(product, selection, galleryOption.name, item.value, quantity) : `/produits/${product.handle}`}
                aria-label={`Photo, ${item.value}`}
                aria-current={selected ? "true" : undefined}
                className={`relative block aspect-square w-16 overflow-hidden rounded-md border lg:w-full ${selected ? "border-2 border-green" : "border-line"}`}
              >
                <MediaView media={item.media} decorative />
              </Link>
            );
          })}
        </div>
        <div className="relative order-1 aspect-[5/4] overflow-hidden rounded-lg lg:order-none">
          <MediaView media={variant.media} priority />
        </div>
      </div>
      <div>
        <p className="mb-4 text-xs text-muted">
          <Link href={`/collections/${collectionHandle}`}>{crumb}</Link>
          <span aria-hidden="true"> / </span>
          {typeCrumb}
        </p>
        {product.pieceUnique ? <p className="mb-3 inline-flex rounded-full border border-green px-2.5 py-1 text-[11px] tracking-[0.12em] uppercase">Pièce unique</p> : null}
        <h1 className="font-serif text-[38px] leading-none font-normal md:text-[52px]">{product.title}</h1>
        <p className="mt-3 max-w-md leading-relaxed text-muted">{lead}</p>
        <p className="mt-5 font-serif text-[28px]">{formatMoney(variant.price.amount)}</p>
        {variant.depositCents > 0 ? (
          <p className="mt-1 text-sm text-muted">Consigne pot {formatMoney(variant.depositCents)}, ajoutée au panier.</p>
        ) : null}

        {product.options.map((option) => (
          <fieldset key={option.name} className="mt-6 border-0 p-0">
            <legend className="mb-2.5 text-xs font-bold tracking-[0.1em] uppercase">
              {option.name}
              {option.name === "Émail" && glaze ? ` — ${glaze}` : ""}
            </legend>
            <div className={option.name === "Émail" ? "flex gap-2.5" : "flex flex-wrap gap-2.5"}>
              {option.values.map((value) => {
                const selected = selection[option.name] === value;
                if (option.name === "Émail") {
                  const sample = product.variants.find((item) => optionValue(item, "Émail") === value);
                  const hex = sample?.media.type === "art" ? sample.media.art.c1 : "#c46a3f";
                  return (
                    <Link
                      key={value}
                      href={withOption(product, selection, option.name, value, quantity)}
                      aria-label={`Émail ${value}`}
                      aria-current={selected ? "true" : undefined}
                      className="rounded-full"
                    >
                      <span
                        className="block size-[34px] rounded-full border-[3px] border-sand"
                        style={{ background: hex, outline: selected ? "2px solid #24352b" : "1px solid #ddd2c2" }}
                      />
                    </Link>
                  );
                }
                return (
                  <Link
                    key={value}
                    href={withOption(product, selection, option.name, value, quantity)}
                    aria-current={selected ? "true" : undefined}
                    className={`rounded-full bg-foam px-4 py-2.5 text-sm ${selected ? "border-2 border-green" : "border border-line"}`}
                  >
                    {value}
                  </Link>
                );
              })}
            </div>
          </fieldset>
        ))}

        <p className="mt-4 flex items-center gap-2 text-[13px]" aria-live="polite">
          <span className={`size-2 rounded-full ${stock.tone === "out" ? "bg-clay-deep" : "bg-stock"}`} aria-hidden="true" />
          {stock.text}
        </p>

        <form action={addProduct} className="mt-7 flex gap-3.5">
          <input type="hidden" name="handle" value={product.handle} />
          <input type="hidden" name="variantId" value={variant.id} />
          <input type="hidden" name="quantity" value={quantity} />
          {Object.entries(selection).map(([name, value]) => {
            const key = OPTION_QUERY[name];
            return key ? <input key={key} type="hidden" name={key} value={value} /> : null;
          })}
          {quantity > 1 ? <input type="hidden" name="quantite" value={quantity} /> : null}
          <div className="inline-flex items-center rounded-full border border-green font-semibold">
            {quantity <= 1 ? (
              <span className="px-4 py-3.5 text-muted" aria-hidden="true">
                −
              </span>
            ) : (
              <Link href={productHref(product.handle, selection, quantity - 1)} className="px-4 py-3.5" aria-label="Diminuer la quantité">
                −
              </Link>
            )}
            <span className="min-w-6 text-center" aria-live="polite">
              {quantity}
            </span>
            {max > 0 && quantity < max ? (
              <Link href={productHref(product.handle, selection, quantity + 1)} className="px-4 py-3.5" aria-label="Augmenter la quantité">
                +
              </Link>
            ) : (
              <span className="px-4 py-3.5 text-muted" aria-hidden="true">
                +
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={max === 0}
            className="flex-1 rounded-full bg-green px-6 py-3.5 text-center text-sm font-semibold text-sand disabled:cursor-not-allowed disabled:opacity-50"
          >
            {max === 0 ? "Épuisé" : "Ajouter au panier"}
          </button>
        </form>
        {added ? (
          <p role="status" className="mt-3 text-sm">
            Ajouté au panier. <Link href="/panier">Voir le panier</Link>
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mt-3 text-sm text-clay-deep">
            {error}
          </p>
        ) : null}

        <div className="mt-7 border-t border-line">
          <details className="fold">
            <summary>Entretien</summary>
            <p className="fold-body">{product.details.care}</p>
          </details>
          <details className="fold">
            <summary>Livraison et retours</summary>
            <p className="fold-body">{product.details.shipping}</p>
          </details>
          <details className="fold">
            <summary>Fabriqué à l’atelier</summary>
            <p className="fold-body">{product.details.workshop}</p>
          </details>
        </div>
      </div>
    </div>
  );
}
