import type { Metadata } from "next";
import Link from "next/link";

import { formatDate } from "@/domain/format";
import { journal } from "@/data/journal";

export const metadata: Metadata = {
  title: "L’atelier",
  description: "L’atelier fictif Terre & Mèche, à Douarnenez : grès tourné, cuisson au bois, bougies en pots consignés.",
  alternates: { canonical: "/atelier" },
};

export default function AtelierPage() {
  return (
    <main>
      <header className="px-[18px] py-12 md:px-12 md:py-16">
        <p className="text-xs tracking-[0.14em] uppercase text-muted">Douarnenez</p>
        <h1 className="mt-3 max-w-4xl font-serif text-5xl leading-none font-normal md:text-7xl">L’atelier, derrière le port.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          Terre & Mèche n’existe pas. L’atelier raconté ici non plus. Ce qui est réel, c’est la façon dont une petite
          production — marchés, carnet, messages privés — se range dans une boutique : variantes, stock à l’unité, et
          consigne.
        </p>
      </header>
      <section className="grid border-t border-line md:grid-cols-3">
        {[
          ["Le tour", "Les pièces partent d’une boule de grès. La hauteur indiquée est celle du modèle, pas au millimètre."],
          ["Le four", "Deux cuissons au bois par mois. L’émail rouille vient du fer, et il n’en sort jamais deux pareils."],
          ["Le carnet", "Avant la boutique, le stock tenait sur une page. Une pièce unique vendue deux fois, c’était arrivé."],
        ].map(([title, text]) => (
          <div key={title} className="border-b border-line px-[18px] py-8 md:border-r md:border-b-0 md:px-12">
            <h2 className="font-serif text-3xl font-normal">{title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </section>
      <section className="px-[18px] py-12 md:px-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-serif text-4xl font-normal">Journal</h2>
          <Link href="/journal" className="text-sm underline">
            Tous les textes
          </Link>
        </div>
        <ul className="mt-8 grid gap-8 md:grid-cols-2">
          {journal.map((article) => (
            <li key={article.slug} className="border-t border-line pt-5">
              <p className="text-xs tracking-[0.12em] uppercase text-muted">
                {article.kicker} · {formatDate(article.date)}
              </p>
              <h3 className="mt-2 font-serif text-3xl font-normal">
                <Link href={`/journal/${article.slug}`}>{article.title}</Link>
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{article.excerpt}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
