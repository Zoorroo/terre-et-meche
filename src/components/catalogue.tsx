import Link from "next/link";

import { MediaView } from "@/components/media-view";
import type { CatalogueFilter, ProductCard, SortKey } from "@/domain/types";

const pill = "inline-flex min-h-10 items-center rounded-full border px-3.5 py-2 text-[13px]";

export function catalogueHref(basePath: string, filter: string, sort: SortKey): string {
  const params = new URLSearchParams();
  if (filter !== "tout") params.set("filtre", filter);
  if (sort !== "nouveautes") params.set("tri", sort);
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function CatalogueToolbar({
  title,
  basePath,
  filters,
  active,
  sort,
}: {
  title: string;
  basePath: string;
  filters: readonly CatalogueFilter[];
  active: string;
  sort: SortKey;
}) {
  const sortLabel = sort === "prix-asc" ? "prix croissant" : sort === "prix-desc" ? "prix décroissant" : "nouveautés";
  return (
    <div className="flex flex-col items-start gap-3 px-[18px] pt-9 pb-5 md:flex-row md:items-center md:justify-between md:px-12">
      <h2 className="font-serif text-4xl font-normal">{title}</h2>
      <div className="flex flex-wrap items-center gap-2.5">
        {filters.map((filter) => {
          const selected = filter.id === active;
          return (
            <Link
              key={filter.id}
              href={catalogueHref(basePath, filter.id, sort)}
              aria-current={selected ? "true" : undefined}
              className={`${pill} ${selected ? "border-green bg-green text-sand" : "border-line bg-foam text-green"}`}
            >
              {filter.label}
            </Link>
          );
        })}
        <details className="relative">
          <summary className={`${pill} cursor-pointer border-line bg-foam`}>Trier : {sortLabel} ▾</summary>
          <div className="absolute right-0 z-20 mt-1.5 min-w-52 rounded-xl border border-line bg-foam p-1.5">
            <Link className="block rounded-lg px-3 py-2 text-sm" href={catalogueHref(basePath, active, "nouveautes")}>
              Nouveautés
            </Link>
            <Link className="block rounded-lg px-3 py-2 text-sm" href={catalogueHref(basePath, active, "prix-asc")}>
              Prix croissant
            </Link>
            <Link className="block rounded-lg px-3 py-2 text-sm" href={catalogueHref(basePath, active, "prix-desc")}>
              Prix décroissant
            </Link>
          </div>
        </details>
      </div>
    </div>
  );
}

export function ProductGrid({ cards }: { cards: readonly ProductCard[] }) {
  if (cards.length === 0) {
    return <p className="px-[18px] pb-14 text-muted md:px-12">Aucune pièce dans cette sélection.</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-3.5 px-[18px] pb-14 md:grid-cols-4 md:gap-6 md:px-12">
      {cards.map((card) => (
        <li key={card.handle}>
          <Link href={`/produits/${card.handle}`} className="group block">
            <span className="relative block aspect-[4/5] overflow-hidden rounded-md">
              {card.badge ? (
                <span className="absolute top-2.5 left-2.5 z-10 rounded-full bg-sand px-2 py-1 text-[11px] font-bold tracking-wide">
                  {card.badge}
                </span>
              ) : null}
              <MediaView media={card.media} decorative />
            </span>
            <span className="mt-3 block font-serif text-xl font-normal">{card.title}</span>
            <span className="mt-1 block text-[13px] text-muted">{card.summary}</span>
            {card.swatches.length > 0 ? (
              <span className="mt-2.5 flex gap-1.5" aria-hidden="true">
                {card.swatches.map((swatch) => (
                  <span
                    key={swatch.name}
                    className="size-3.5 rounded-full border border-black/15"
                    style={{ background: swatch.hex }}
                  />
                ))}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
