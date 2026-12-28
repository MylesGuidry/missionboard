import Discussion from "@/components/Discussion";
import { getLaunch } from "@/lib/launches";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Discussion" };

export default async function DiscussionPage({
  searchParams,
}: {
  searchParams: Promise<{ mission?: string | string[] }>;
}) {
  const { mission } = await searchParams;
  const missionId = typeof mission === "string" && mission ? mission : "general";
  const launch = await getLaunch(missionId).catch(() => null);

  return (
    <main className="min-h-screen bg-slate-950 p-4 pt-20 text-white md:p-8">
      <section className="mx-auto max-w-4xl">
        <Link
          href={launch ? `/mission/${launch.id}` : "/dashboard"}
          className="text-blue-300 hover:underline"
        >
          ← Back to {launch ? "Mission" : "Dashboard"}
        </Link>

        <h1 className="mt-6 text-3xl font-bold md:text-4xl">
          {launch ? launch.mission : "Mission Discussion"}
        </h1>
        <p className="mt-2 text-slate-300">
          {launch
            ? "Talk about this mission."
            : "Talk about upcoming launches, mission updates, and space exploration."}
        </p>

        <Discussion key={missionId} missionId={missionId} />
      </section>
    </main>
  );
}
