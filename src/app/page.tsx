import Link from "next/link";

import { CatalogueToolbar, ProductGrid } from "@/components/catalogue";
import { JsonLd } from "@/components/json-ld";
import { MediaView } from "@/components/media-view";
import { Reassurance } from "@/components/site-footer";
import { filterCards, parseSort, sortCards, toCard } from "@/domain/catalogue";
import { homeFilters, homepageHandles } from "@/data/catalogue";
import { firstParam, siteUrl } from "@/lib/site";
import { getCatalog } from "@/server/store";

const hero = {
  type: "art" as const,
  alt: "Pot en grès tourné, émail rouille, posé sur le banc de l’atelier",
  art: { kind: "jar" as const, c1: "#C46A3F", c2: "#8E4527", bg: "#d9c9b4" },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const sort = parseSort(firstParam(params.tri));
  const requested = firstParam(params.filtre) ?? "tout";
  const active = homeFilters.some((filter) => filter.id === requested) ? requested : "tout";
  const filter = homeFilters.find((item) => item.id === active) ?? homeFilters[0];
  if (!filter) return null;
  const catalog = await getCatalog();
  const products = await catalog.listProducts();
  const handles = new Set<string>(homepageHandles);
  const featured = products.filter((product) => handles.has(product.handle));
  const source = featured.length > 0 ? featured : products;
  const cards = sortCards(
    filterCards(source.map(toCard), filter.types ? [...filter.types] : null),
    sort,
  );

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Terre & Mèche",
          url: siteUrl(),
          description: "Céramique et bougies faites main à Douarnenez. Marque fictive.",
          potentialAction: {
            "@type": "SearchAction",
            target: `${siteUrl()}/recherche?q={query}`,
            "query-input": "required name=query",
          },
        }}
      />
      <section className="grid min-h-0 md:min-h-[470px] md:grid-cols-2">
        <div className="flex flex-col justify-center gap-4 px-[18px] py-7 md:gap-6 md:px-12 md:py-[72px]">
          <p className="w-fit rounded-full border border-green px-2.5 py-1 text-[11px] tracking-[0.12em] uppercase">
            Collection d’automne
          </p>
          <h1 className="font-serif text-[42px] leading-none font-normal md:text-[68px]">
            Grès, cire et feu de <br />
            bois.
          </h1>
          <p className="max-w-[440px] text-[17px] leading-relaxed text-muted">
            Des pièces tournées une à une dans notre atelier breton, et des bougies coulées dans nos pots en grès, à
            rapporter ensuite pour être remplis.
          </p>
          <div>
            <Link href="#collection" className="inline-flex rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
              Découvrir la collection
            </Link>
          </div>
        </div>
        <div className="relative order-first h-[300px] md:order-none md:h-auto">
          <MediaView media={hero} />
        </div>
      </section>
      <section id="collection">
        <CatalogueToolbar title="Céramique" basePath="/" filters={[...homeFilters]} active={active} sort={sort} />
        <ProductGrid cards={cards} />
      </section>
      <Reassurance />
    </main>
  );
}
