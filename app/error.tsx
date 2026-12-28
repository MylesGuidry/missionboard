"use client";

import Link from "next/link";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-8 text-center text-white">
      <h1 className="text-3xl font-bold">We couldn&apos;t load this page</h1>
      <p className="mt-3 text-slate-300">
        The launch data provider may be busy. Try again in a few minutes.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          onClick={retry}
          className="rounded-xl bg-blue-500 px-4 py-2 font-semibold hover:bg-blue-600"
        >
          Try Again
        </button>
        <Link
          href="/dashboard"
          className="rounded-xl border border-slate-600 px-4 py-2 font-semibold hover:bg-slate-800"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
