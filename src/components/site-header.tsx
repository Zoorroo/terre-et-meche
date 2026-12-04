import Link from "next/link";

import { getCart } from "@/server/store";

const NAV = [
  { href: "/collections/ceramique", label: "Céramique" },
  { href: "/collections/bougies", label: "Bougies" },
  { href: "/collections/coffrets", label: "Coffrets" },
  { href: "/atelier", label: "L’atelier" },
] as const;

function MenuIcon() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true" fill="none">
      <path d="M1 1h18M1 7h18M1 13h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export async function SiteHeader() {
  const cart = await getCart();
  const count = cart.totalQuantity;
  const cartLabel = count > 0 ? `Panier, ${count} article${count > 1 ? "s" : ""}` : "Panier";

  return (
    <header className="grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-line px-[18px] py-3.5 md:grid-cols-[1fr_auto_1fr] md:px-12 md:py-5">
      <div className="flex items-center">
        <details className="md:hidden">
          <summary role="button" className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center" aria-label="Ouvrir le menu">
            <MenuIcon />
          </summary>
          <nav
            aria-label="Navigation mobile"
            className="absolute left-0 right-0 z-30 mt-3 flex flex-col gap-1 border-y border-line bg-sand px-[18px] py-3"
          >
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="py-2 text-base">
                {item.label}
              </Link>
            ))}
            <Link href="/recherche" className="py-2 text-base">
              Rechercher
            </Link>
            <Link href="/compte" className="py-2 text-base">
              Compte
            </Link>
          </nav>
        </details>
        <nav aria-label="Navigation principale" className="hidden items-center gap-7 text-sm md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <Link href="/" className="font-serif text-2xl leading-none md:justify-self-center md:text-[30px]">
        Terre & Mèche
      </Link>
      <div className="flex items-center justify-end gap-5 text-sm">
        <Link href="/recherche" className="hidden md:inline">
          Rechercher
        </Link>
        <Link href="/compte" className="hidden md:inline">
          Compte
        </Link>
        <Link href="/panier" aria-label={cartLabel} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true">Panier</span>
          {count > 0 ? (
            <span aria-hidden="true" className="rounded-full bg-clay-deep px-1.5 py-px text-[11px] font-semibold text-white">
              {count}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
