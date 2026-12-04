import type { Metadata } from "next";
import Link from "next/link";

import { formatDate } from "@/domain/format";
import { journal } from "@/data/journal";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes d’atelier de Terre & Mèche : cuisson au bois et pots consignés.",
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  return (
    <main className="px-[18px] py-12 md:px-12">
      <h1 className="font-serif text-5xl font-normal md:text-6xl">Journal</h1>
      <ul className="mt-10 max-w-3xl divide-y divide-line border-t border-line">
        {journal.map((article) => (
          <li key={article.slug} className="py-6">
            <p className="text-xs tracking-[0.12em] uppercase text-muted">{formatDate(article.date)}</p>
            <h2 className="mt-2 font-serif text-3xl font-normal">
              <Link href={`/journal/${article.slug}`}>{article.title}</Link>
            </h2>
            <p className="mt-2 text-muted">{article.excerpt}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
