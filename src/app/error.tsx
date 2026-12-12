"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-5 text-center">
      <h1 className="font-serif text-2xl">Something went wrong</h1>
      <p className="mt-1 text-sm text-muted">Please try again in a moment.</p>
      <button onClick={reset} className="btn mt-6">
        Try again
      </button>
    </main>
  );
}
