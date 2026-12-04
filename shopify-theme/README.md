# Section Liquid optionnelle

`sections/variant-picker.liquid` est un sélecteur émail × taille pour un thème Online Store 2.0. La boutique Next.js ne l’utilise pas.

Pour l’essayer sur un dev store :

1. Copier le fichier dans le dossier `sections/` du thème.
2. L’ajouter au template produit (`templates/product.json`) à la place du sélecteur natif, sur une fiche qui a les options Émail et Taille (ou Format, Composition).
3. Le script met à jour le prix, le texte de stock, l’identifiant envoyé au formulaire d’ajout, et l’image si la variante en a une.

Les pastilles connaissent les émaux du catalogue de démo (Rouille, Sauge, Grès clair, Mer, Brut, Forêt, Brume, Terre cuite, Sable). Une valeur inconnue reste un disque terracotta.
