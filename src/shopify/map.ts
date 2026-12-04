import { decimalToCents } from "@/domain/format";
import { CONSIGNE_PRODUCT_HANDLE, type ArtKind, type ArtSpec, type Media, type Product, type Variant } from "@/domain/types";

export type ShopifyImage = {
  url: string;
  altText?: string | null;
  width?: number | null;
  height?: number | null;
};

export type ShopifyProductNode = {
  id: string;
  handle: string;
  title: string;
  description: string;
  productType: string;
  tags: string[];
  vendor: string;
  createdAt: string;
  options: { name: string; values: string[] }[];
  featuredImage?: ShopifyImage | null;
  collections?: { nodes: { handle: string }[] };
  pieceUnique?: { value: string } | null;
  deposit?: { value: string } | null;
  variants: {
    nodes: {
      id: string;
      title: string;
      sku?: string | null;
      availableForSale: boolean;
      quantityAvailable?: number | null;
      price: { amount: string; currencyCode: string };
      selectedOptions: { name: string; value: string }[];
      image?: ShopifyImage | null;
    }[];
  };
};

const CARE =
  "Lavage à la main pour le grès émaillé. Pour une bougie, première combustion jusqu’au bord et mèche coupée à 5 mm.";
const SHIPPING = "Expédition selon les délais indiqués par la boutique Shopify.";
const WORKSHOP = "Pièce Terre & Mèche. Les métadonnées custom.piece_unique et custom.consigne_cents pilotent les pièces uniques et la consigne.";

function kindFromType(productType: string): ArtKind {
  const value = productType.toLowerCase();
  if (value.includes("bougie")) return "candle";
  if (value.includes("bol")) return "bowl";
  if (value.includes("assiette")) return "plate";
  if (value.includes("pichet")) return "pitcher";
  if (value.includes("coffret")) return "box";
  if (value.includes("pot")) return "jar";
  return "tall";
}

export function fallbackArt(seed: string, productType: string): ArtSpec {
  let hash = 0;
  for (const char of seed) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0;
  const hue = hash % 360;
  return {
    kind: kindFromType(productType),
    c1: `hsl(${hue} 35% 52%)`,
    c2: `hsl(${hue} 28% 34%)`,
    bg: "#e3d7c6",
  };
}

function imageMedia(image: ShopifyImage | null | undefined, alt: string, productType: string, seed: string): Media {
  if (image?.url) {
    return {
      type: "image",
      alt: image.altText || alt,
      url: image.url,
      width: image.width ?? 1200,
      height: image.height ?? 1200,
    };
  }
  return { type: "art", alt, art: fallbackArt(seed, productType) };
}

function parseDepositCents(value: string | null | undefined, tags: string[]): number {
  if (value) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed > 0) return Math.round(parsed);
  }
  if (tags.includes("consigne")) return 200;
  return 0;
}

export function mapProduct(node: ShopifyProductNode): Product {
  const pieceUnique = node.pieceUnique?.value === "true" || node.tags.includes("piece-unique");
  const depositCents = parseDepositCents(node.deposit?.value, node.tags);
  const hidden = node.handle === CONSIGNE_PRODUCT_HANDLE || node.tags.includes("hidden");
  const variants: Variant[] = node.variants.nodes.map((variant, index) => {
    const quantity = variant.quantityAvailable;
    const quantityAvailable =
      typeof quantity === "number" ? quantity : variant.availableForSale ? (pieceUnique ? 1 : 99) : 0;
    return {
      id: variant.id,
      title: variant.title,
      sku: variant.sku || `${node.handle}-${index + 1}`,
      availableForSale: variant.availableForSale && quantityAvailable > 0,
      quantityAvailable,
      price: { amount: decimalToCents(variant.price.amount), currencyCode: "EUR" },
      selectedOptions: variant.selectedOptions,
      media: imageMedia(variant.image ?? node.featuredImage, `${node.title}, ${variant.title}`, node.productType, variant.id),
      featured: index === 0,
      depositCents: node.handle === CONSIGNE_PRODUCT_HANDLE ? 0 : depositCents,
    };
  });

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    excerpt: node.description.split(". ")[0]?.slice(0, 90) || node.productType,
    description: node.description,
    productType: node.productType || "Pièce",
    tags: node.tags,
    vendor: node.vendor || "Terre & Mèche",
    options: node.options,
    variants,
    collectionHandles: node.collections?.nodes.map((collection) => collection.handle) ?? [],
    pieceUnique,
    hidden,
    createdAt: node.createdAt,
    seo: {
      title: node.title,
      description: node.description.slice(0, 160) || node.title,
    },
    details: { care: CARE, shipping: SHIPPING, workshop: WORKSHOP },
  };
}
