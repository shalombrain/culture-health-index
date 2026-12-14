"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Friendly fallback when a page fails to render (e.g. the database is unreachable). */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-24">
      <p className="eyebrow">Culture Health Index</p>
      <h1 className="mt-4 text-5xl leading-tight">Something went wrong on our side.</h1>
      <p className="mt-4 text-lg text-ink-2">
        Please try again in a moment. If it keeps happening, let us know and quote the code below.
      </p>
      {error.digest && <p className="mt-4 font-mono text-sm text-muted">Error {error.digest}</p>}
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Home
        </Link>
      </div>
    </main>
  );
}
