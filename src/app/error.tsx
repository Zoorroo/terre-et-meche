"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="px-[18px] py-16 md:px-12">
      <h1 className="font-serif text-5xl font-normal">La page n’a pas pu s’afficher.</h1>
      <p className="mt-4 max-w-lg text-muted">Réessayez. Si la boutique Shopify est branchée, vérifiez le domaine et le jeton.</p>
      <button type="button" onClick={reset} className="mt-8 rounded-full bg-green px-6 py-3.5 text-sm font-semibold text-sand">
        Réessayer
      </button>
    </main>
  );
}
