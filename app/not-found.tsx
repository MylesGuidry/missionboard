import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 p-8 text-center text-white">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-3 text-slate-300">
        This mission or page doesn&apos;t exist.
      </p>
      <Link href="/dashboard" className="mt-6 text-blue-300 hover:underline">
        ← Back to Dashboard
      </Link>
    </main>
  );
}
