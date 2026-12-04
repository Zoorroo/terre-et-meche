import Link from "next/link";

export default function NotFound() {
  return (
    <main className="px-[18px] py-16 md:px-12">
      <h1 className="font-serif text-5xl font-normal">Cette page n’est pas sur l’étagère.</h1>
      <p className="mt-4 max-w-lg text-muted">Le lien est ancien, ou la pièce n’a jamais existé dans le catalogue.</p>
      <Link href="/" className="mt-8 inline-flex rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
        Retour à la boutique
      </Link>
    </main>
  );
}
