import type { Metadata } from "next";
import { DM_Serif_Display, Manrope } from "next/font/google";

import { DemoRibbon, SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteUrl } from "@/lib/site";

import "./globals.css";

const sans = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const serif = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Terre & Mèche — céramique et bougies",
    template: "%s · Terre & Mèche",
  },
  description:
    "Grès tourné et bougies coulées à Douarnenez. Émaux, pièces uniques et pots consignés. Marque fictive, boutique de démonstration.",
  applicationName: "Terre & Mèche",
  openGraph: {
    locale: "fr_FR",
    siteName: "Terre & Mèche",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <p className="bg-green px-4 py-[9px] text-center text-[11px] tracking-[0.08em] text-sand md:text-xs">
          Fabriqué à la main à Douarnenez · Livraison soignée en France
        </p>
        <SiteHeader />
        <div id="contenu">{children}</div>
        <SiteFooter />
        <DemoRibbon />
      </body>
    </html>
  );
}
