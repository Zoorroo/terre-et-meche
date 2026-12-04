import { addItem, emptyCart, hydrate, isConsigneLine, removeLine, updateItem } from "@/domain/cart";
import { checkCartStock } from "@/domain/catalogue";
import type { CartErrorCode, CartMutation, CartView, Product, SlimCart, SlimLine } from "@/domain/types";
import type { CatalogRepository } from "@/catalog/repository";
import type { StorefrontClient } from "@/shopify/client";
import { diffCartLines, type RemoteLine } from "@/shopify/diff";
import { decimalToCents } from "@/domain/format";
import { CART_CREATE, CART_LINES_ADD, CART_LINES_REMOVE, CART_LINES_UPDATE, CART_QUERY } from "@/shopify/queries";
import { fallbackArt } from "@/shopify/map";

type UserError = { message: string };

type ShopifyCartLine = {
  id: string;
  quantity: number;
  attributes: { key: string; value: string }[];
  merchandise: {
    id: string;
    title: string;
    availableForSale: boolean;
    quantityAvailable?: number | null;
    price: { amount: string; currencyCode: string };
    image?: { url: string; altText?: string | null; width?: number | null; height?: number | null } | null;
    product: {
      handle: string;
      title: string;
      productType: string;
      tags: string[];
      pieceUnique?: { value: string } | null;
    };
  };
};

type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: { nodes: ShopifyCartLine[] };
};

export interface CartIdStore {
  get(): Promise<string | null>;
  set(id: string): Promise<void>;
  clear(): Promise<void>;
}

function slimFromRemote(cart: ShopifyCart | null): SlimCart {
  if (!cart) return emptyCart();
  return {
    id: cart.id,
    lines: cart.lines.nodes.map((line) => ({
      id: line.id,
      merchandiseId: line.merchandise.id,
      quantity: line.quantity,
      attributes: line.attributes,
    })),
  };
}

function remoteLines(cart: ShopifyCart | null): RemoteLine[] {
  if (!cart) return [];
  return cart.lines.nodes.map((line) => ({
    id: line.id,
    merchandiseId: line.merchandise.id,
    quantity: line.quantity,
    parent: line.attributes.find((item) => item.key === "parent")?.value ?? null,
  }));
}

function viewFromShopify(cart: ShopifyCart): CartView {
    const lines = cart.lines.nodes.map((line) => {
    const parent = line.attributes.find((item) => item.key === "parent")?.value ?? null;
    const deposit =
      line.merchandise.product.handle === "consigne-pot" ||
      line.attributes.some((item) => item.key === "kind" && item.value === "consigne");
    const pieceUnique =
      line.merchandise.product.pieceUnique?.value === "true" || line.merchandise.product.tags.includes("piece-unique");
    const quantityAvailable =
      typeof line.merchandise.quantityAvailable === "number"
        ? line.merchandise.quantityAvailable
        : line.merchandise.availableForSale
          ? pieceUnique
            ? 1
            : 99
          : 0;
    const unitPrice = decimalToCents(line.merchandise.price.amount);
    const image = line.merchandise.image;
    return {
      id: line.id,
      merchandiseId: line.merchandise.id,
      productHandle: line.merchandise.product.handle,
      productTitle: deposit ? "Consigne" : line.merchandise.product.title,
      variantTitle: deposit
        ? `Pot · ${line.attributes.find((item) => item.key === "pour")?.value ?? ""}`
        : line.merchandise.title,
      quantity: line.quantity,
      unitPrice,
      lineTotal: unitPrice * line.quantity,
      media: image?.url
        ? {
            type: "image" as const,
            alt: image.altText || line.merchandise.product.title,
            url: image.url,
            width: image.width ?? 800,
            height: image.height ?? 800,
          }
        : {
            type: "art" as const,
            alt: line.merchandise.product.title,
            art: fallbackArt(line.merchandise.id, line.merchandise.product.productType),
          },
      pieceUnique,
      isDeposit: deposit,
      parentMerchandiseId: parent,
      maxQuantity: deposit ? line.quantity : pieceUnique ? Math.min(1, quantityAvailable) : quantityAvailable,
    };
  });

  const goods = lines.filter((line) => !line.isDeposit);
  const deposits = lines.filter((line) => line.isDeposit);
  const ordered = goods.flatMap((line) => {
    const deposit = deposits.find((item) => item.parentMerchandiseId === line.merchandiseId);
    return deposit ? [line, deposit] : [line];
  });
  const subtotal = goods.reduce((sum, line) => sum + line.lineTotal, 0);
  const deposit = deposits.reduce((sum, line) => sum + line.lineTotal, 0);
  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    lines: ordered,
    totalQuantity: ordered.reduce((sum, line) => sum + line.quantity, 0),
    totals: { subtotal, deposit, discount: 0, total: subtotal + deposit },
    voucher: null,
  };
}

export class ShopifyCartRepository {
  constructor(
    private readonly client: StorefrontClient,
    private readonly ids: CartIdStore,
    private readonly catalog: CatalogRepository,
  ) {}

  private async load(): Promise<ShopifyCart | null> {
    const id = await this.ids.get();
    if (!id) return null;
    const data = await this.client<{ cart: ShopifyCart | null }>(CART_QUERY, { id });
    if (!data.cart) {
      await this.ids.clear();
      return null;
    }
    return data.cart;
  }

  async getCart(): Promise<CartView> {
    const [remote, products] = await Promise.all([this.load(), this.catalog.listProducts({ includeHidden: true })]);
    if (!remote) return hydrate(emptyCart(), products, null, null);
    return viewFromShopify(remote);
  }

  private async mutate(planned: SlimCart): Promise<CartView> {
    const remote = await this.load();
    const diff = diffCartLines(remoteLines(remote), planned.lines);
    let current = remote;

    const asInput = (line: SlimLine) => ({
      merchandiseId: line.merchandiseId,
      quantity: line.quantity,
      attributes: line.attributes,
    });

    if (!current) {
      const data = await this.client<{ cartCreate: { cart: ShopifyCart | null; userErrors: UserError[] } }>(CART_CREATE, {
        input: { lines: planned.lines.map(asInput) },
      });
      if (data.cartCreate.userErrors.length || !data.cartCreate.cart) {
        throw new Error(data.cartCreate.userErrors.map((error) => error.message).join(" ") || "Panier Shopify refusé.");
      }
      await this.ids.set(data.cartCreate.cart.id);
      return viewFromShopify(data.cartCreate.cart);
    }

    if (diff.remove.length) {
      const data = await this.client<{ cartLinesRemove: { cart: ShopifyCart | null; userErrors: UserError[] } }>(
        CART_LINES_REMOVE,
        { cartId: current.id, lineIds: diff.remove },
      );
      if (!data.cartLinesRemove.cart) throw new Error("Impossible de mettre à jour le panier Shopify.");
      current = data.cartLinesRemove.cart;
    }
    if (diff.update.length) {
      const data = await this.client<{ cartLinesUpdate: { cart: ShopifyCart | null; userErrors: UserError[] } }>(
        CART_LINES_UPDATE,
        { cartId: current.id, lines: diff.update },
      );
      if (!data.cartLinesUpdate.cart) throw new Error("Impossible de mettre à jour le panier Shopify.");
      current = data.cartLinesUpdate.cart;
    }
    if (diff.add.length) {
      const data = await this.client<{ cartLinesAdd: { cart: ShopifyCart | null; userErrors: UserError[] } }>(CART_LINES_ADD, {
        cartId: current.id,
        lines: diff.add.map(asInput),
      });
      if (!data.cartLinesAdd.cart) throw new Error("Impossible d’ajouter au panier Shopify.");
      current = data.cartLinesAdd.cart;
    }
    await this.ids.set(current.id);
    return viewFromShopify(current);
  }

  private async plan(
    change: (cart: SlimCart, products: Product[]) => { ok: true; cart: SlimCart } | { ok: false; code: CartErrorCode; cart: SlimCart },
  ): Promise<CartMutation> {
    const products = await this.catalog.listProducts({ includeHidden: true });
    const current = slimFromRemote(await this.load());
    const result = change(current, products);
    if (!result.ok) return { ok: false, code: result.code, cart: hydrate(current, products, null) };
    const cart = await this.mutate(result.cart);
    return { ok: true, cart };
  }

  addItem(variantId: string, quantity: number): Promise<CartMutation> {
    return this.plan((cart, products) => addItem(cart, products, variantId, quantity));
  }

  updateItem(lineId: string, quantity: number): Promise<CartMutation> {
    return this.plan((cart, products) => updateItem(cart, products, lineId, quantity));
  }

  async removeItem(lineId: string): Promise<CartMutation> {
    const current = slimFromRemote(await this.load());
    const next = removeLine(current, lineId);
    const cart = await this.mutate(next);
    return { ok: true, cart };
  }

  async assertAvailable(): Promise<{ ok: true } | { ok: false; code: CartErrorCode }> {
    const products = await this.catalog.listProducts({ includeHidden: true });
    const current = slimFromRemote(await this.load());
    const stock = checkCartStock(current.lines, products);
    if (!stock.ok) return stock;
    const availability = await this.catalog.checkAvailability(current.lines.map((line) => line.merchandiseId));
    for (const line of current.lines) {
      const found = availability.find((item) => item.variantId === line.merchandiseId);
      if (!found || !found.availableForSale || found.quantityAvailable < line.quantity) {
        const located = products.find((product) => product.variants.some((variant) => variant.id === line.merchandiseId));
        return { ok: false, code: located?.pieceUnique && !isConsigneLine(line) ? "unique-sold" : "unavailable" };
      }
    }
    return { ok: true };
  }

  async checkoutUrl(): Promise<string | null> {
    const remote = await this.load();
    return remote?.checkoutUrl ?? null;
  }
}
