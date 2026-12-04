import type { CartErrorCode } from "@/domain/types";

export const CART_ERROR_MESSAGES: Record<CartErrorCode, string> = {
  missing: "Cette variante n’existe pas.",
  soldout: "Cette pièce est épuisée.",
  unique: "Pièce unique : une seule peut être réservée.",
  stock: "Il ne reste pas assez de pièces.",
  consigne: "La consigne suit l’article, elle ne s’ajoute pas seule.",
  empty: "Votre panier est vide.",
  "unique-sold": "Cette pièce unique vient d’être vendue. Retirez-la du panier pour continuer.",
  unavailable: "Un article n’est plus disponible dans la quantité demandée.",
  voucher: "Ce code ne correspond à aucun pot consigné, ou il a déjà été échangé.",
};

export function cartErrorMessage(code: string | undefined): string | null {
  if (!code) return null;
  if (code in CART_ERROR_MESSAGES) return CART_ERROR_MESSAGES[code as CartErrorCode];
  return null;
}
