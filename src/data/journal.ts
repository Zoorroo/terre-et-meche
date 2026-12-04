export type JournalArticle = {
  slug: string;
  title: string;
  date: string;
  kicker: string;
  excerpt: string;
  paragraphs: string[];
};

export const journal: readonly JournalArticle[] = [
  {
    slug: "cuisson-au-bois",
    title: "La cuisson au bois, une nuit à l’atelier",
    date: "2026-09-18",
    kicker: "Atelier",
    excerpt: "Le four de la rue de l’Île s’allume deux fois par mois. Le grès en sort rouille, parfois un peu plus sombre d’un côté.",
    paragraphs: [
      "À Douarnenez, le four est dans la cour derrière l’atelier, à l’abri du vent du port. On l’allume en fin d’après-midi. La première heure ne sert qu’à chasser l’humidité du grès : trop vite, et une pièce que l’on a tournée le matin se fend.",
      "Le bois est du chêne et un peu de pin d’échouage, fendu court. Vers minuit la chambre passe au rouge. C’est là que l’émail rouille prend sa couleur : l’oxyde de fer, le même que dans la terre locale, fond et se pose différemment selon que la flamme lèche la panse ou l’épaule.",
      "Au matin on ne défourne pas. Il faut attendre que l’on puisse poser la main. Chaque pièce est ensuite notée dans le carnet : émail, hauteur, et si elle part au marché du samedi ou si elle reste pour la boutique. Le carnet se trompe. La boutique, elle, compte ce qui est vraiment sur l’étagère.",
    ],
  },
  {
    slug: "pots-consignes",
    title: "Rapporter le pot, garder la cire",
    date: "2026-10-02",
    kicker: "Consigne",
    excerpt: "Les bougies sont coulées dans les pots que l’on tourne. Vides, ils reviennent : deux euros, et on les remplit à nouveau.",
    paragraphs: [
      "Une bougie Terre & Mèche n’est pas un verre que l’on jette. Le pot est du grès, assez épais pour revenir au marché dans un sac, et la cire est du colza. Le prix de la bougie comprend la cire, la mèche, et une consigne de 2 € pour le pot.",
      "Sur le ticket et dans l’e-mail de commande, un code est inscrit. POT-2048-1, par exemple. Quand le pot est vide, on le rapporte le samedi sur le port, ou l’on saisit le code sur la page Consigne. Le bon qui en sort s’applique au panier suivant, pour le même montant.",
      "Un pot fêlé n’est pas repris : on le dit au stand, et le code ne donne rien. Un pot d’une autre marque non plus. Ce qui revient est lavé, séché, et recoulé. Figuier, genêt, ou bois flotté, selon ce qui est dans la bassine cette semaine.",
    ],
  },
];

export function getArticle(slug: string): JournalArticle | undefined {
  return journal.find((article) => article.slug === slug);
}
