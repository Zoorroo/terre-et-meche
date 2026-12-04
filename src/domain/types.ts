export const CONSIGNE_PRODUCT_HANDLE = "consigne-pot";
export const CONSIGNE_VARIANT_ID = "gid://shopify/ProductVariant/900001";
export const DEPOSIT_LABEL = "Consigne pot en grès";

export type Money = {
  amount: number;
  currencyCode: "EUR";
};

export type ArtKind = "jar" | "tall" | "bowl" | "candle" | "plate" | "pitcher" | "box";

export type ArtSpec = {
  kind: ArtKind;
  c1: string;
  c2: string;
  bg: string;
  label?: string;
};

export type Media =
  | { type: "art"; alt: string; art: ArtSpec }
  | { type: "image"; alt: string; url: string; width: number; height: number };

export type SelectedOption = {
  name: string;
  value: string;
};

export type Variant = {
  id: string;
  title: string;
  sku: string;
  availableForSale: boolean;
  quantityAvailable: number;
  price: Money;
  selectedOptions: SelectedOption[];
  media: Media;
  featured: boolean;
  /** Cents added as a separate consigne cart line. 0 when the variant has no jar to return. */
  depositCents: number;
};

export type ProductOption = {
  name: string;
  values: string[];
};

export type Product = {
  id: string;
  handle: string;
  title: string;
  excerpt: string;
  description: string;
  productType: string;
  tags: string[];
  vendor: string;
  options: ProductOption[];
  variants: Variant[];
  collectionHandles: string[];
  pieceUnique: boolean;
  hidden: boolean;
  createdAt: string;
  seo: { title: string; description: string };
  details: { care: string; shipping: string; workshop: string };
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  productHandles: string[];
};

export type CollectionDetail = Collection & {
  products: Product[];
};

export type Availability = {
  variantId: string;
  quantityAvailable: number;
  availableForSale: boolean;
};

export type Attribute = {
  key: string;
  value: string;
};

export type SlimLine = {
  id: string;
  merchandiseId: string;
  quantity: number;
  attributes: Attribute[];
};

export type SlimCart = {
  id: string;
  lines: SlimLine[];
};

export type CartLineView = {
  id: string;
  merchandiseId: string;
  productHandle: string;
  productTitle: string;
  variantTitle: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  media: Media;
  pieceUnique: boolean;
  isDeposit: boolean;
  parentMerchandiseId: string | null;
  maxQuantity: number;
};

export type Voucher = {
  code: string;
  cents: number;
  jarCode: string;
};

export type CartTotals = {
  subtotal: number;
  deposit: number;
  discount: number;
  total: number;
};

export type CartView = {
  id: string;
  checkoutUrl: string | null;
  lines: CartLineView[];
  totalQuantity: number;
  totals: CartTotals;
  voucher: Voucher | null;
};

export type CartErrorCode =
  | "missing"
  | "soldout"
  | "unique"
  | "stock"
  | "consigne"
  | "empty"
  | "unique-sold"
  | "unavailable"
  | "voucher";

export type CartMutation =
  | { ok: true; cart: CartView }
  | { ok: false; code: CartErrorCode; cart: CartView };

export type Buyer = {
  firstName: string;
  lastName: string;
  email: string;
  address1: string;
  zip: string;
  city: string;
  country: "France";
};

export type OrderLine = {
  title: string;
  variantTitle: string;
  quantity: number;
  unitPrice: number;
  isDeposit: boolean;
};

export type ReturnCode = {
  code: string;
  cents: number;
  label: string;
};

export type Order = {
  number: string;
  createdAt: string;
  email: string;
  buyerName: string;
  address: string;
  lines: OrderLine[];
  returnCodes: ReturnCode[];
  subtotal: number;
  deposit: number;
  discount: number;
  total: number;
  voucherCode: string | null;
};

export type ProductCard = {
  handle: string;
  title: string;
  summary: string;
  productType: string;
  badge: string | null;
  createdAt: string;
  priceCents: number;
  soldOut: boolean;
  swatches: { name: string; hex: string }[];
  media: Media;
};

export type SortKey = "nouveautes" | "prix-asc" | "prix-desc";

export type CatalogueFilter = {
  id: string;
  label: string;
  types: readonly string[] | null;
};
