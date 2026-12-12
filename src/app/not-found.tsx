import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-5 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={80} height={80} className="opacity-50" />
      <h1 className="mt-5 font-serif text-2xl">Nothing on this shelf</h1>
      <p className="mt-1 text-sm text-muted">The page you wanted is missing or private.</p>
      <Link href="/" className="btn mt-6">
        Back home
      </Link>
    </main>
  );
}
