import Countdown from "@/components/Countdown";
import FavoriteButton from "@/components/FavoriteButton";
import LaunchOutlook from "@/components/LaunchOutlook";
import LocalTime from "@/components/LocalTime";
import { getLaunch } from "@/lib/launches";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const launch = await getLaunch(id).catch(() => null);
  return { title: launch?.mission ?? "Mission" };
}

export default async function MissionPage({ params }: Props) {
  const { id } = await params;
  const launch = await getLaunch(id);

  if (!launch) notFound();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black p-4 pt-20 text-white md:p-8">
      <section className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-blue-300 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-8 rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow md:p-8">
          <div className="flex items-center justify-between">
            <p className="text-sm uppercase tracking-widest text-blue-300">
              Mission Details
            </p>
            <FavoriteButton missionId={launch.id} missionName={launch.mission} />
          </div>

          <h1 className="mt-4 text-3xl font-bold md:text-4xl">
            {launch.mission}
          </h1>

          <p className="mt-3 max-w-3xl text-slate-300">
            {launch.description ?? "No description available."}
          </p>

          {launch.image && (
            // eslint-disable-next-line @next/next/no-img-element -- remote image, host not fixed
            <img
              src={launch.image}
              alt={launch.mission}
              className="mt-6 h-[350px] w-full rounded-2xl border border-slate-700 object-cover"
            />
          )}

          <div className="mt-8">
            <Countdown launchTime={launch.launchTime} />
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <DetailCard title="Rocket">{launch.rocket}</DetailCard>
            <DetailCard title="Agency">{launch.agency}</DetailCard>
            <DetailCard title="Launch Site">{launch.location}</DetailCard>
            <DetailCard title="Launch Time (Your Time Zone)">
              <LocalTime date={launch.launchTime} />
            </DetailCard>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/discussion?mission=${launch.id}`}
              className="rounded-xl bg-blue-500 px-4 py-2 font-semibold text-white hover:bg-blue-600"
            >
              Discuss Mission
            </Link>
            <a
              href={`/mission/${launch.id}/calendar`}
              className="rounded-xl border border-slate-600 px-4 py-2 font-semibold text-white hover:bg-slate-800"
            >
              Add to Calendar
            </a>
          </div>
        </div>

        <div className="mt-8">
          <LaunchOutlook launch={launch} />
        </div>
      </section>
    </main>
  );
}

function DetailCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
      <p className="text-sm uppercase tracking-widest text-slate-400">
        {title}
      </p>
      <p className="mt-3 text-lg font-semibold text-white">{children}</p>
    </div>
  );
}
