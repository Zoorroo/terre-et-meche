# Terre & Mèche

Boutique headless pour Terre & Mèche, marque fictive de céramique et de bougies faites main à Douarnenez.

Portfolio storefront for a fictional client: a Brittany workshop that sells stoneware and candles at markets and on Instagram, and used to track stock in a notebook. Orders arrived by direct message, one-of-a-kind pieces were sold twice, and the jar deposit had no system at all. This repo is the shop that fixes that, built to the same bar as a production Next.js app: typed boundaries, tests, accessibility, and a demo that runs with no accounts and no paid keys.

The brand, the people, and the orders are invented. Nothing here is a real client result.

## Screenshots

Home and product pages follow the supplied mockups: sand ground, forest green, DM Serif Display, glaze swatches, and the demo ribbon.

![Home, desktop](docs/screenshots/desktop-home.png)

![Vase Ondine, desktop](docs/screenshots/desktop-product.png)

![Vase Ondine, mobile](docs/screenshots/mobile-product.png)

![Cart with a consigned candle](docs/screenshots/desktop-cart.png)

## Architecture

The UI talks to a catalogue and a cart through repository interfaces. Demo mode is the default. A real Shopify Storefront API adapter is selected only when both `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` are set.

```mermaid
flowchart LR
  subgraph app [Next.js App Router]
    Pages[Server pages]
    Actions[Server actions]
  end
  Pages --> Catalog[CatalogRepository]
  Actions --> Cart[Cart repository]
  Catalog --> Mock[Mock adapter and seed]
  Catalog --> SF[Shopify Storefront GraphQL]
  Cart --> Cookie[HTTP-only cookie cart]
  Cart --> CartAPI[Shopify Cart API]
  Actions --> Checkout{Mode}
  Checkout --> Demo[Demo confirmation and React Email]
  Checkout --> ShopifyCheckout[Shopify checkout URL]
```

Pages are server-rendered. Variant changes are links, so the price, the image, and the stock update without a client bundle. The only client component is the error boundary. Cart writes, checkout, and the consigne form are server actions.

## Data model

A sellable piece is a product. What the customer actually buys is a variant: glaze × size, glaze × format, or a coffret composition. Price, stock, image, and deposit live on the variant.

```mermaid
erDiagram
  PRODUCT ||--|{ VARIANT : has
  PRODUCT {
    string handle
    boolean pieceUnique
    boolean hidden
  }
  VARIANT {
    string id
    int priceCents
    int quantityAvailable
    int depositCents
    string glaze
    string size
  }
  VARIANT ||--o| CONSIGNE_LINE : "adds when depositCents > 0"
  ORDER ||--|{ RETURN_CODE : issues
  RETURN_CODE ||--o| VOUCHER : redeems
```

- **Variants.** `Émail` × `Taille` (or `Format`, or `Composition`). The URL carries the selection (`?emai=Sauge&taille=Grand…`). The server resolves the variant, then renders its price, art, and stock.
- **Pièce unique.** `pieceUnique` plus `quantityAvailable: 1`. The quantity cannot pass 1. Checkout calls `checkAvailability` again. In demo mode a purchase is stored in the browser and the piece renders as sold. `vase-penmarch` starts already sold, so the sold-out state is visible without buying anything.
- **Consigne.** A variant with `depositCents` (200) adds a second cart line, the hidden product `consigne-pot`, kept in step with the parent quantity. The confirmation and the email include a return code (`POT-…`). The consigne page turns that code, or a seeded demo code, into a single-use voucher (`BON-…`) applied to the next cart. In Shopify mode the same line is a real variant; gift-card issuance stays on the Admin API, which the Storefront API cannot do.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. No Docker, no database, no account. Copy `.env.example` to `.env.local` only if you want to change the public site URL or point at Shopify.

Useful demo paths:

| Path | What it shows |
| --- | --- |
| `/` | Autumn collection, filters, sort |
| `/produits/vase-ondine` | Glaze × size, price and image |
| `/produits/pichet-iroise` | Pièce unique, stock 1 |
| `/produits/vase-penmarch` | Already sold |
| `/produits/bougie-figuier` | Candle plus consigne line |
| `/consigne` | Return a jar. Try `POT-FIGUIER-204` |
| `/commande` | Demo checkout, no payment |
| `/emails/confirmation` | Branded confirmation email |
| `/atelier`, `/journal` | Workshop and notes |

## Test

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run lhci
```

Vitest covers variant resolution, unique-piece caps, the consigne line, voucher redemption, the Storefront mapper, and the rendered email. Playwright walks the shop on desktop and mobile: filter, variant, cart, demo checkout, unique piece selling out, and the jar code. Lighthouse CI asserts mobile performance, accessibility, best practices, and SEO at 0.90 / 0.95 / 0.90 / 0.95 on the home page, a product, a collection, and the consigne page. A local run scored 100 on all four.

GitHub Actions (`.github/workflows/ci.yml`) runs the same sequence on Node 22.

## Deploy on Vercel

The app is a standard Next.js project.

1. Import the repository.
2. Framework preset: Next.js. Build command `npm run build`, output left as the default.
3. Set `NEXT_PUBLIC_SITE_URL` to the production origin, with no trailing slash. Leave the Shopify variables empty to keep demo mode.
4. Deploy. Demo orders stay in the visitor’s cookie. There is nothing to migrate.

Cookies are marked `Secure` only when `NEXT_PUBLIC_SITE_URL` starts with `https://`, so `next start` on http://localhost still keeps the cart.

## Plug in a Shopify dev store

1. Create a free development store, or use a Hydrogen demo store.
2. In the Shopify admin, create a custom app and install it with the Storefront API scopes `unauthenticated_read_product_listings`, `unauthenticated_read_product_inventory`, and `unauthenticated_write_checkouts`.
3. Put the shop domain and the Storefront access token in the environment:

```bash
SHOPIFY_STORE_DOMAIN=your-shop.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=your-public-token
SHOPIFY_API_VERSION=2026-10
NEXT_PUBLIC_SITE_URL=https://your-deployment.example
```

4. Model the catalogue with the same ideas the seed uses:
   - Options named `Émail` and `Taille` (or `Format` / `Composition`). Unknown option names still render; swatch colours fall back to a generated hue.
   - Product metafield `custom.piece_unique` (boolean) or the tag `piece-unique`.
   - Product metafield `custom.consigne_cents` (integer cents, `200`) or the tag `consigne`.
   - A product with handle `consigne-pot`, priced at the deposit, so the cart can add that variant. Tag it `hidden` if it should stay out of collections.
5. Restart. Collections, search, stock, and the cart then come from the Storefront API (`2026-10` by default). Checkout redirects to `cart.checkoutUrl`. The real adapter is not required for tests or for `npm run dev`.

An optional Liquid section that mirrors the variant picker lives in `shopify-theme/`. The Next.js app does not load it. See `shopify-theme/README.md`.

## Trade-offs

- **Demo cart instead of a database.** Purchases, vouchers, and orders live in HTTP-only cookies. Two browsers do not share stock. That is the right scope for a demo that must boot with `npm install && npm run dev`, and the wrong scope for a real warehouse. Shopify inventory replaces it the moment the env vars are set.
- **Consigne voucher is local.** The Storefront Cart API can attach a gift card, but only the Admin API can mint one. Demo mode issues the voucher itself. Shopify mode still adds the deposit as a cart line and documents the gift card as a follow-up.
- **Art instead of photography.** The seed draws the pieces in SVG, the same shapes as the mockups, so the demo has no image CDN and the mobile Lighthouse run stays light. The Shopify adapter prefers each variant’s real image and falls back to the same drawing.
- **Almost no client JavaScript.** Filters, sort, swatches, and quantity are links and forms. The interaction is a navigation, not an instant optimistic update. The payoff is a small page and a shop that still works if the script does not.
- **Checkout does not take payment in demo mode.** There is no card form to mislead anyone. The confirmation and the email say so.

## Stack

Next.js App Router, React 19, TypeScript strict, Tailwind CSS, Zod, Vitest, Playwright, React Email, GitHub Actions, Lighthouse CI.
