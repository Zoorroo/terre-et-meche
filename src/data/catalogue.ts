import { money } from "@/domain/format";
import {
  CONSIGNE_PRODUCT_HANDLE,
  CONSIGNE_VARIANT_ID,
  type ArtKind,
  type ArtSpec,
  type Collection,
  type Product,
  type Variant,
} from "@/domain/types";

const CARE_CLAY =
  "Lavage à la main, à l’eau tiède. Le grès supporte le lave-vaisselle, l’émail préfère l’éponge. Évitez le choc thermique : ni four, ni congélateur.";
const CARE_CANDLE =
  "Première combustion jusqu’au bord du pot, mèche recentrée et coupée à 5 mm. Ne laissez pas une bougie allumée sans surveillance, et arrêtez-la avant le dernier centimètre de cire.";
const SHIPPING =
  "Expédition sous 3 jours ouvrés en France métropolitaine, dans une boîte calée sans plastique. Une pièce unique ne part qu’une fois : si elle est vendue entre-temps, la commande s’arrête avant le paiement.";
const WORKSHOP =
  "Tourné, émaillé et, pour les bougies, coulé à l’atelier de Douarnenez. Les petites variations de teinte et de forme font partie de la pièce.";

const VENDOR = "Terre & Mèche";

type Glaze = { name: string; c1: string; c2: string };
type Axis = { name: string; price: number; stock?: number; depositCents?: number };

const ROUILLE: Glaze = { name: "Rouille", c1: "#C46A3F", c2: "#8E4527" };
const SAUGE: Glaze = { name: "Sauge", c1: "#7f8f7a", c2: "#56654f" };
const CLAIR: Glaze = { name: "Grès clair", c1: "#e9e2d6", c2: "#c6bba8" };
const MER: Glaze = { name: "Mer", c1: "#5f7a84", c2: "#3c525a" };
const BRUT: Glaze = { name: "Brut", c1: "#d8cdbb", c2: "#b3a58f" };
const FORET: Glaze = { name: "Forêt", c1: "#24352B", c2: "#1a2820" };
const BRUME: Glaze = { name: "Brume", c1: "#8fa0a6", c2: "#5d6e74" };
const TERRE: Glaze = { name: "Terre cuite", c1: "#9a6a46", c2: "#6d4a30" };
const SABLE: Glaze = { name: "Sable", c1: "#e6d3b3", c2: "#c4a882" };
const ROUILLE_SOMBRE: Glaze = { name: "Rouille sombre", c1: "#8E4527", c2: "#5c2c16" };

let variantSequence = 110000;

function nextVariantId(): string {
  variantSequence += 1;
  return `gid://shopify/ProductVariant/${variantSequence}`;
}

function slug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-zA-Z0-9]+/g, "")
    .slice(0, 12)
    .toUpperCase();
}

function art(kind: ArtKind, glaze: Glaze, bg: string, label?: string): ArtSpec {
  return { kind, c1: glaze.c1, c2: glaze.c2, bg, ...(label ? { label } : {}) };
}

function expand(input: {
  sku: string;
  kind: ArtKind;
  bg: string;
  label?: string;
  alt: string;
  glazes: Glaze[];
  axisName: string;
  axis: Axis[];
  featured?: { glaze: string; axis: string };
}): Variant[] {
  const variants: Variant[] = [];
  for (const glaze of input.glazes) {
    for (const size of input.axis) {
      const stock = size.stock ?? 8;
      variants.push({
        id: nextVariantId(),
        title: `${glaze.name} / ${size.name}`,
        sku: `${input.sku}-${slug(glaze.name)}-${slug(size.name)}`,
        availableForSale: stock > 0,
        quantityAvailable: stock,
        price: money(size.price),
        selectedOptions: [
          { name: "Émail", value: glaze.name },
          { name: input.axisName, value: size.name },
        ],
        media: {
          type: "art",
          alt: `${input.alt}, émail ${glaze.name.toLowerCase()}, ${size.name}`,
          art: art(input.kind, glaze, input.bg, input.label),
        },
        featured: input.featured?.glaze === glaze.name && input.featured.axis === size.name,
        depositCents: size.depositCents ?? 0,
      });
    }
  }
  return variants;
}

function optionsFrom(variants: Variant[]): Product["options"] {
  const names: string[] = [];
  const values = new Map<string, string[]>();
  for (const variant of variants) {
    for (const option of variant.selectedOptions) {
      if (!values.has(option.name)) {
        names.push(option.name);
        values.set(option.name, []);
      }
      const list = values.get(option.name);
      if (list && !list.includes(option.value)) list.push(option.value);
    }
  }
  return names.map((name) => ({ name, values: values.get(name) ?? [] }));
}

function product(input: Omit<Product, "options" | "vendor" | "hidden"> & { hidden?: boolean }): Product {
  return {
    ...input,
    vendor: VENDOR,
    hidden: input.hidden ?? false,
    options: optionsFrom(input.variants),
  };
}

const ondineVariants = expand({
  sku: "OND",
  kind: "tall",
  bg: "#e3d7c6",
  alt: "Vase Ondine",
  glazes: [ROUILLE, SAUGE, CLAIR],
  axisName: "Taille",
  axis: [
    { name: "Petit · 18 cm", price: 4800, stock: 6 },
    { name: "Moyen · 24 cm", price: 6800, stock: 5 },
    { name: "Grand · 31 cm", price: 9200, stock: 4 },
  ],
  featured: { glaze: "Rouille", axis: "Moyen · 24 cm" },
});
const lowStock = ondineVariants.find(
  (variant) =>
    variant.selectedOptions.some((option) => option.value === "Grès clair") &&
    variant.selectedOptions.some((option) => option.value === "Grand · 31 cm"),
);
if (lowStock) lowStock.quantityAvailable = 2;

export const products: Product[] = [
  product({
    id: "gid://shopify/Product/1001",
    handle: "vase-ondine",
    title: "Vase Ondine",
    excerpt: "Grès émaillé rouille · H 24 cm",
    description:
      "Grès émaillé, tourné à la main. Chaque pièce est unique. La panse est pleine, le col juste assez étroit pour tenir trois tiges.",
    productType: "Vase",
    tags: ["nouveau"],
    variants: ondineVariants,
    collectionHandles: ["ceramique"],
    pieceUnique: false,
    createdAt: "2026-10-08T09:00:00.000Z",
    seo: {
      title: "Vase Ondine",
      description: "Vase en grès émaillé tourné à Douarnenez. Trois émaux, trois tailles, de 18 à 31 cm.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1002",
    handle: "bol-maree",
    title: "Bol Marée",
    excerpt: "Grès chamotté · Ø 16 cm",
    description:
      "Bol bas en grès chamotté, pour le matin ou pour poser un fruit. L’émail mer rappelle l’eau du port quand le ciel est couvert ; la rouille, le fer de la terre.",
    productType: "Bol",
    tags: [],
    variants: expand({
      sku: "MAR",
      kind: "bowl",
      bg: "#e6ddd0",
      alt: "Bol Marée",
      glazes: [MER, ROUILLE],
      axisName: "Taille",
      axis: [
        { name: "Ø 12 cm", price: 3200, stock: 7 },
        { name: "Ø 16 cm", price: 4200, stock: 6 },
      ],
      featured: { glaze: "Mer", axis: "Ø 16 cm" },
    }),
    collectionHandles: ["ceramique"],
    pieceUnique: false,
    createdAt: "2026-10-07T09:00:00.000Z",
    seo: {
      title: "Bol Marée",
      description: "Bol en grès chamotté, émail mer ou rouille, tourné à l’atelier de Douarnenez.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1003",
    handle: "bougie-figuier",
    title: "Bougie Figuier",
    excerpt: "Cire de colza · 45 h",
    description:
      "Cire de colza parfumée figuier, coulée dans un pot en grès que l’on peut rapporter. La consigne de 2 € est ajoutée au panier et se rend quand le pot revient.",
    productType: "Bougie",
    tags: ["rechargeable"],
    variants: expand({
      sku: "FIG",
      kind: "candle",
      bg: "#e3d6c4",
      label: "FIGUIER",
      alt: "Bougie Figuier",
      glazes: [TERRE],
      axisName: "Format",
      axis: [
        { name: "Pot 90 ml · 25 h", price: 1800, stock: 12, depositCents: 200 },
        { name: "Pot 180 ml · 45 h", price: 2800, stock: 14, depositCents: 200 },
      ],
      featured: { glaze: "Terre cuite", axis: "Pot 180 ml · 45 h" },
    }),
    collectionHandles: ["bougies"],
    pieceUnique: false,
    createdAt: "2026-10-06T09:00:00.000Z",
    seo: {
      title: "Bougie Figuier",
      description: "Bougie à la cire de colza, figuier, coulée dans un pot en grès consigné.",
    },
    details: { care: CARE_CANDLE, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1004",
    handle: "soliflore-greve",
    title: "Soliflore Grève",
    excerpt: "Grès brut · H 31 cm",
    description:
      "Soliflore haut, pour une seule tige. Le grès brut garde le grain du tournage ; l’émail forêt le ferme et l’assombrit.",
    productType: "Soliflore",
    tags: [],
    variants: expand({
      sku: "GRE",
      kind: "tall",
      bg: "#ece4d8",
      alt: "Soliflore Grève",
      glazes: [BRUT, FORET],
      axisName: "Taille",
      axis: [{ name: "H 31 cm", price: 5400, stock: 4 }],
      featured: { glaze: "Brut", axis: "H 31 cm" },
    }),
    collectionHandles: ["ceramique"],
    pieceUnique: false,
    createdAt: "2026-10-05T09:00:00.000Z",
    seo: {
      title: "Soliflore Grève",
      description: "Soliflore en grès de 31 cm, brut ou émail forêt, tourné à Douarnenez.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1005",
    handle: "pot-a-bougie",
    title: "Pot à bougie",
    excerpt: "Grès nu · à faire remplir",
    description:
      "Le pot seul, sans cire. On le remplit à l’atelier ou vous le gardez. La consigne est la même que pour les bougies : 2 €, rendus au retour.",
    productType: "Pot à bougie",
    tags: ["rechargeable"],
    variants: expand({
      sku: "POT",
      kind: "jar",
      bg: "#e7dccb",
      alt: "Pot à bougie en grès",
      glazes: [TERRE, BRUT],
      axisName: "Format",
      axis: [{ name: "180 ml", price: 1600, stock: 9, depositCents: 200 }],
      featured: { glaze: "Terre cuite", axis: "180 ml" },
    }),
    collectionHandles: ["ceramique", "bougies"],
    pieceUnique: false,
    createdAt: "2026-10-04T09:00:00.000Z",
    seo: {
      title: "Pot à bougie",
      description: "Pot en grès consigné, prêt à être rempli d’une bougie Terre & Mèche.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1006",
    handle: "pichet-iroise",
    title: "Pichet Iroise",
    excerpt: "Pièce unique · grès émaillé brume",
    description:
      "Un seul pichet, tourné un matin de brume. L’anse est un peu plus épaisse d’un côté, le bec verse juste. Quand il est vendu, il disparaît de l’étagère.",
    productType: "Pichet",
    tags: ["piece-unique"],
    variants: expand({
      sku: "IRO",
      kind: "pitcher",
      bg: "#e4ddd2",
      alt: "Pichet Iroise, pièce unique",
      glazes: [BRUME],
      axisName: "Taille",
      axis: [{ name: "H 22 cm", price: 12800, stock: 1 }],
      featured: { glaze: "Brume", axis: "H 22 cm" },
    }),
    collectionHandles: ["ceramique"],
    pieceUnique: true,
    createdAt: "2026-10-03T09:00:00.000Z",
    seo: {
      title: "Pichet Iroise",
      description: "Pichet en grès, pièce unique tournée à Douarnenez. Une seule pièce en stock.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1007",
    handle: "assiette-cote",
    title: "Assiette Côte",
    excerpt: "Grès émaillé · Ø 21 cm",
    description: "Assiette plate, bord légèrement relevé à la estèque. Elle passe à table tous les jours.",
    productType: "Assiette",
    tags: [],
    variants: expand({
      sku: "COT",
      kind: "plate",
      bg: "#efe6d8",
      alt: "Assiette Côte",
      glazes: [SABLE, MER],
      axisName: "Taille",
      axis: [{ name: "Ø 21 cm", price: 3600, stock: 8 }],
      featured: { glaze: "Sable", axis: "Ø 21 cm" },
    }),
    collectionHandles: ["ceramique"],
    pieceUnique: false,
    createdAt: "2026-10-02T09:00:00.000Z",
    seo: {
      title: "Assiette Côte",
      description: "Assiette en grès de 21 cm, émail sable ou mer.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1008",
    handle: "coffret-automne",
    title: "Coffret d’automne",
    excerpt: "Une pièce tournée et une bougie",
    description:
      "Un coffret pour offrir sans choisir à la place de quelqu’un : un vase ou un bol, et une bougie coulée dans son pot. La consigne du pot est dans le coffret.",
    productType: "Coffret",
    tags: [],
    variants: [
      {
        id: nextVariantId(),
        title: "Ondine & Figuier",
        sku: "COF-OND",
        availableForSale: true,
        quantityAvailable: 5,
        price: money(8600),
        selectedOptions: [{ name: "Composition", value: "Ondine & Figuier" }],
        media: {
          type: "art",
          alt: "Coffret d’automne, vase Ondine et bougie Figuier",
          art: art("box", ROUILLE, "#e8dccb", "AUTOMNE"),
        },
        featured: true,
        depositCents: 200,
      },
      {
        id: nextVariantId(),
        title: "Bol & Genêt",
        sku: "COF-BOL",
        availableForSale: true,
        quantityAvailable: 4,
        price: money(7800),
        selectedOptions: [{ name: "Composition", value: "Bol & Genêt" }],
        media: {
          type: "art",
          alt: "Coffret d’automne, bol et bougie Genêt",
          art: art("box", SABLE, "#efe4d4"),
        },
        featured: false,
        depositCents: 200,
      },
    ],
    collectionHandles: ["coffrets"],
    pieceUnique: false,
    createdAt: "2026-10-01T09:00:00.000Z",
    seo: {
      title: "Coffret d’automne",
      description: "Coffret cadeau : céramique tournée et bougie en pot consigné.",
    },
    details: { care: `${CARE_CLAY} ${CARE_CANDLE}`, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1009",
    handle: "bougie-genet",
    title: "Bougie Genêt",
    excerpt: "Cire de colza · genêt",
    description: "Genêt, un peu vert et sucré, coulé dans un pot sable. Même consigne que la Figuier : le pot se rapporte.",
    productType: "Bougie",
    tags: ["rechargeable"],
    variants: expand({
      sku: "GEN",
      kind: "candle",
      bg: "#efe4d2",
      label: "GENÊT",
      alt: "Bougie Genêt",
      glazes: [SABLE],
      axisName: "Format",
      axis: [{ name: "Pot 180 ml · 45 h", price: 2600, stock: 11, depositCents: 200 }],
      featured: { glaze: "Sable", axis: "Pot 180 ml · 45 h" },
    }),
    collectionHandles: ["bougies"],
    pieceUnique: false,
    createdAt: "2026-09-20T09:00:00.000Z",
    seo: {
      title: "Bougie Genêt",
      description: "Bougie genêt à la cire de colza, pot en grès consigné.",
    },
    details: { care: CARE_CANDLE, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1010",
    handle: "bougie-bois-flotte",
    title: "Bougie Bois flotté",
    excerpt: "Cire de colza · bois flotté",
    description: "Bois salé, un peu fumé, pour les soirs où la fenêtre reste ouverte. Pot en grès brut, consigné.",
    productType: "Bougie",
    tags: ["rechargeable"],
    variants: expand({
      sku: "BOI",
      kind: "candle",
      bg: "#e6dfd4",
      label: "BOIS",
      alt: "Bougie Bois flotté",
      glazes: [BRUT],
      axisName: "Format",
      axis: [{ name: "Pot 180 ml · 45 h", price: 3000, stock: 8, depositCents: 200 }],
      featured: { glaze: "Brut", axis: "Pot 180 ml · 45 h" },
    }),
    collectionHandles: ["bougies"],
    pieceUnique: false,
    createdAt: "2026-09-15T09:00:00.000Z",
    seo: {
      title: "Bougie Bois flotté",
      description: "Bougie bois flotté, cire de colza, pot en grès consigné.",
    },
    details: { care: CARE_CANDLE, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1011",
    handle: "vase-penmarch",
    title: "Vase Penmarc’h",
    excerpt: "Pièce unique · déjà vendue",
    description:
      "Ce vase est sorti du four plus sombre que prévu, presque brun sur l’épaule. Il a été vendu. Il reste visible pour montrer ce que devient une pièce unique une fois partie.",
    productType: "Vase",
    tags: ["piece-unique"],
    variants: expand({
      sku: "PEN",
      kind: "tall",
      bg: "#e5d9cc",
      alt: "Vase Penmarc’h, pièce unique épuisée",
      glazes: [ROUILLE_SOMBRE],
      axisName: "Taille",
      axis: [{ name: "H 28 cm", price: 14000, stock: 0 }],
      featured: { glaze: "Rouille sombre", axis: "H 28 cm" },
    }),
    collectionHandles: ["ceramique"],
    pieceUnique: true,
    createdAt: "2026-09-01T09:00:00.000Z",
    seo: {
      title: "Vase Penmarc’h",
      description: "Vase en grès, pièce unique. Exemplaire vendu.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/1012",
    handle: "coffret-table",
    title: "Coffret de table",
    excerpt: "Deux bols, avec ou sans bougie",
    description:
      "Deux bols Marée et, si vous le voulez, une bougie. Sans la bougie, il n’y a pas de consigne : rien à rapporter.",
    productType: "Coffret",
    tags: [],
    variants: [
      {
        id: nextVariantId(),
        title: "Deux bols & bougie",
        sku: "TAB-BOU",
        availableForSale: true,
        quantityAvailable: 3,
        price: money(11200),
        selectedOptions: [{ name: "Composition", value: "Deux bols & bougie" }],
        media: {
          type: "art",
          alt: "Coffret de table, deux bols et une bougie",
          art: art("box", MER, "#e4ddd3", "TABLE"),
        },
        featured: true,
        depositCents: 200,
      },
      {
        id: nextVariantId(),
        title: "Deux bols",
        sku: "TAB-BOL",
        availableForSale: true,
        quantityAvailable: 4,
        price: money(7400),
        selectedOptions: [{ name: "Composition", value: "Deux bols" }],
        media: {
          type: "art",
          alt: "Coffret de table, deux bols",
          art: art("box", MER, "#e4ddd3"),
        },
        featured: false,
        depositCents: 0,
      },
    ],
    collectionHandles: ["coffrets"],
    pieceUnique: false,
    createdAt: "2026-08-20T09:00:00.000Z",
    seo: {
      title: "Coffret de table",
      description: "Coffret de deux bols en grès, avec ou sans bougie consignée.",
    },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
  product({
    id: "gid://shopify/Product/9000",
    handle: CONSIGNE_PRODUCT_HANDLE,
    title: "Consigne pot en grès",
    excerpt: "Montant rendu au retour du pot",
    description: "Ligne de consigne ajoutée automatiquement avec un pot. Elle n’est pas vendue seule.",
    productType: "Consigne",
    tags: ["hidden"],
    hidden: true,
    variants: [
      {
        id: CONSIGNE_VARIANT_ID,
        title: "Pot consigné",
        sku: "CONSIGNE",
        availableForSale: true,
        quantityAvailable: 9999,
        price: money(200),
        selectedOptions: [{ name: "Type", value: "Consigne" }],
        media: {
          type: "art",
          alt: "Pot en grès consigné",
          art: art("jar", TERRE, "#e7dccb"),
        },
        featured: true,
        depositCents: 0,
      },
    ],
    collectionHandles: [],
    pieceUnique: false,
    createdAt: "2026-01-01T09:00:00.000Z",
    seo: { title: "Consigne", description: "Consigne des pots en grès Terre & Mèche." },
    details: { care: CARE_CLAY, shipping: SHIPPING, workshop: WORKSHOP },
  }),
];

export const collections: Collection[] = [
  {
    id: "gid://shopify/Collection/1",
    handle: "ceramique",
    title: "Céramique",
    description: "Pièces tournées une à une à Douarnenez. Émail, taille, et parfois une seule pièce.",
    productHandles: [
      "vase-ondine",
      "bol-maree",
      "soliflore-greve",
      "pot-a-bougie",
      "pichet-iroise",
      "assiette-cote",
      "vase-penmarch",
    ],
  },
  {
    id: "gid://shopify/Collection/2",
    handle: "bougies",
    title: "Bougies",
    description: "Cire de colza coulée dans nos pots en grès. La consigne est ajoutée au panier, le pot se rapporte.",
    productHandles: ["bougie-figuier", "bougie-genet", "bougie-bois-flotte", "pot-a-bougie"],
  },
  {
    id: "gid://shopify/Collection/3",
    handle: "coffrets",
    title: "Coffrets",
    description: "Des associations prêtes à offrir, emballées sans plastique.",
    productHandles: ["coffret-automne", "coffret-table"],
  },
];

export const homepageHandles = [
  "vase-ondine",
  "bol-maree",
  "bougie-figuier",
  "soliflore-greve",
  "pot-a-bougie",
  "pichet-iroise",
  "assiette-cote",
  "coffret-automne",
] as const;

export const homeFilters = [
  { id: "tout", label: "Tout", types: null },
  { id: "vases", label: "Vases", types: ["Vase", "Soliflore"] },
  { id: "bols", label: "Bols", types: ["Bol"] },
  { id: "pots", label: "Pots à bougie", types: ["Pot à bougie"] },
] as const;

export function visibleProducts(): Product[] {
  return products.filter((item) => !item.hidden);
}

export function getSeedProduct(handle: string): Product | undefined {
  return products.find((item) => item.handle === handle);
}
