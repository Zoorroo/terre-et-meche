import type { Metadata } from "next";

import { ProductGrid } from "@/components/catalogue";
import { toCard } from "@/domain/catalogue";
import { firstParam } from "@/lib/site";
import { getCatalog } from "@/server/store";

export const metadata: Metadata = {
  title: "Recherche",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = firstParam((await searchParams).q)?.trim() ?? "";
  const results = q ? await (await getCatalog()).search(q) : [];

  return (
    <main className="py-10">
      <form action="/recherche" className="px-[18px] md:px-12">
        <h1 className="font-serif text-5xl font-normal">Rechercher</h1>
        <div className="mt-6 flex max-w-xl flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="q">
            Rechercher une pièce
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            className="flex-1 rounded-full border border-line bg-foam px-4 py-3"
          />
          <button type="submit" className="rounded-full bg-green px-6 py-3 text-sm font-semibold text-sand">
            Rechercher
          </button>
        </div>
      </form>
      {q ? (
        <section className="mt-8" aria-live="polite">
          <h2 className="px-[18px] font-serif text-2xl font-normal md:px-12">
            {results.length} résultat{results.length > 1 ? "s" : ""} pour « {q} »
          </h2>
          <div className="mt-4">
            <ProductGrid cards={results.map(toCard)} />
          </div>
        </section>
      ) : (
        <p className="mt-6 px-[18px] text-muted md:px-12">Saisissez un mot : vase, figuier, grès, consigne.</p>
      )}
    </main>
  );
}
