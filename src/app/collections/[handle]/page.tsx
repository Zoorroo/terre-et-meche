import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CatalogueToolbar, ProductGrid } from "@/components/catalogue";
import { filterCards, parseSort, sortCards, toCard } from "@/domain/catalogue";
import type { CatalogueFilter, ProductCard } from "@/domain/types";
import { firstParam } from "@/lib/site";
import { getCatalog } from "@/server/store";

type Params = { handle: string };

function filtersFor(cards: readonly ProductCard[]): CatalogueFilter[] {
  const types = [...new Set(cards.map((card) => card.productType))];
  if (types.length < 2) return [];
  return [
    { id: "tout", label: "Tout", types: null },
    ...types.map((type) => ({ id: type, label: type, types: [type] })),
  ];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { handle } = await params;
  const collection = await (await getCatalog()).getCollection(handle);
  if (!collection) return { title: "Collection" };
  return {
    title: collection.title,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.handle}` },
  };
}

export default async function CollectionPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { handle } = await params;
  const collection = await (await getCatalog()).getCollection(handle);
  if (!collection) notFound();
  const query = await searchParams;
  const sort = parseSort(firstParam(query.tri));
  const allCards = collection.products.map(toCard);
  const filters = filtersFor(allCards);
  const requested = firstParam(query.filtre) ?? "tout";
  const active = filters.some((filter) => filter.id === requested) ? requested : "tout";
  const filter = filters.find((item) => item.id === active);
  const cards = sortCards(filterCards(allCards, filter?.types ?? null), sort);

  return (
    <main>
      <header className="px-[18px] pt-10 md:px-12">
        <h1 className="font-serif text-5xl font-normal md:text-6xl">{collection.title}</h1>
        <p className="mt-4 max-w-xl leading-relaxed text-muted">{collection.description}</p>
      </header>
      <CatalogueToolbar
        title="Pièces"
        basePath={`/collections/${collection.handle}`}
        filters={filters}
        active={active}
        sort={sort}
      />
      <ProductGrid cards={cards} />
    </main>
  );
}
