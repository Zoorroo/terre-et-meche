import type { MetadataRoute } from "next";

import { journal } from "@/data/journal";
import { siteUrl } from "@/lib/site";
import { getCatalog } from "@/server/store";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const catalog = await getCatalog();
  const [products, collections] = await Promise.all([catalog.listProducts(), catalog.listCollections()]);
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/atelier`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/journal`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/consigne`, changeFrequency: "monthly", priority: 0.6 },
    ...journal.map((article) => ({
      url: `${base}/journal/${article.slug}`,
      changeFrequency: "yearly" as const,
      priority: 0.4,
    })),
    ...collections.map((collection) => ({
      url: `${base}/collections/${collection.handle}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((product) => ({
      url: `${base}/produits/${product.handle}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
