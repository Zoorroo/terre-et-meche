import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-[18px] py-10 md:px-12">
      <div className="grid gap-8 md:grid-cols-3">
        <div>
          <p className="font-serif text-2xl">Terre & Mèche</p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
            Atelier fictif de grès et de cire, Douarnenez. Rien n’est encaissé en mode démo.
          </p>
        </div>
        <nav aria-label="Pied de page" className="flex flex-col gap-2 text-sm">
          <Link href="/collections/ceramique">Céramique</Link>
          <Link href="/collections/bougies">Bougies</Link>
          <Link href="/consigne">Consigne des pots</Link>
          <Link href="/journal">Journal</Link>
          <Link href="/compte">Compte</Link>
        </nav>
        <p className="text-sm leading-relaxed text-muted">
          Marque fictive, projet de portfolio. Les pièces, les stocks et les commandes de démonstration restent dans votre
          navigateur.
        </p>
      </div>
    </footer>
  );
}

export function DemoRibbon() {
  return (
    <p className="demo-ribbon">
      <strong>Projet démo</strong>
      <span className="full">Marque fictive · boutique Shopify conçue par Wayno</span>
      <span className="short">Client fictif · par Wayno</span>
    </p>
  );
}

export function Reassurance() {
  const items = [
    ["Fait main", "Chaque pièce est unique, petites variations comprises."],
    ["Emballage sans plastique", "Papier recyclé et calage en carton."],
    ["Pots consignés", "Rapportez vos pots vides : on les remplit."],
  ] as const;
  return (
    <section aria-label="Engagements" className="grid border-t border-line md:grid-cols-3">
      {items.map(([title, text]) => (
        <div key={title} className="border-b border-line px-[18px] py-6 text-sm md:border-r md:border-b-0 md:px-12 md:py-7 last:md:border-r-0">
          <p className="font-serif text-xl">{title}</p>
          <p className="mt-1 text-muted">{text}</p>
        </div>
      ))}
    </section>
  );
}
