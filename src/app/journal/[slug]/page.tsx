import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { formatDate } from "@/domain/format";
import { getArticle, journal } from "@/data/journal";

type Params = { slug: string };

export function generateStaticParams() {
  return journal.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return { title: "Journal" };
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/journal/${article.slug}` },
  };
}

export default async function ArticlePage({ params }: { params: Promise<Params> }) {
  const article = getArticle((await params).slug);
  if (!article) notFound();
  return (
    <main className="px-[18px] py-12 md:px-12">
      <p className="text-xs tracking-[0.12em] uppercase text-muted">
        <Link href="/journal">Journal</Link> · {formatDate(article.date)}
      </p>
      <h1 className="mt-3 max-w-3xl font-serif text-5xl leading-none font-normal">{article.title}</h1>
      <div className="mt-8 max-w-2xl space-y-5 text-[17px] leading-relaxed">
        {article.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </main>
  );
}
