import Countdown from "@/components/Countdown";
import LaunchButton from "@/components/LaunchButton";
import LaunchOutlook from "@/components/LaunchOutlook";
import LocalTime from "@/components/LocalTime";
import MissionSearchList from "@/components/MissionSearchList";
import { getApod } from "@/lib/apod";
import {
  findNextLaunch,
  getLaunch,
  getUpcomingLaunches,
  type Launch,
} from "@/lib/launches";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  // Render per request so an API outage is never baked into the build or a
  // cached page. The API responses themselves are still cached.
  await connection();

  const launches = await getUpcomingLaunches().catch((error) => {
    console.error(error);
    return null;
  });

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-black p-4 pt-20 text-white md:p-8">
      <section className="mx-auto max-w-6xl">
        <h1 className="text-4xl font-bold md:text-5xl">🚀 MissionBoard</h1>
        <p className="mt-2 text-slate-300">
          Upcoming launches and mission discussion
        </p>

        {launches && launches.length > 0 ? (
          <Launches launches={launches} />
        ) : (
          <div className="mt-8 rounded-3xl border border-slate-700 bg-slate-900 p-8">
            <h2 className="text-xl font-semibold">
              {launches ? "No upcoming launches" : "Launch data is unavailable"}
            </h2>
            <p className="mt-2 text-slate-300">
              {launches
                ? "Nothing is scheduled right now. Check back soon."
                : "The launch data provider isn't responding. Try again in a few minutes."}
            </p>
          </div>
        )}

        <Suspense
          fallback={
            <ApodCard>
              <p className="mt-4 text-slate-400">Loading…</p>
            </ApodCard>
          }
        >
          <Apod />
        </Suspense>
      </section>
    </main>
  );
}

async function Launches({ launches }: { launches: Launch[] }) {
  const next = findNextLaunch(launches) ?? launches[0];
  // The API keeps finished launches in its upcoming list for a while.
  const upcoming = launches.filter(
    (launch) => !/success|failure/i.test(launch.status)
  );
  const details = (await getLaunch(next.id).catch(() => null)) ?? {
    ...next,
    agencyRecord: null,
    webcasts: [],
  };

  return (
    <>
      <div className="mt-8 rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow md:p-8">
        <p className="text-sm uppercase tracking-widest text-blue-300">
          Next Launch
        </p>

        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          <Link href={`/mission/${next.id}`} className="hover:underline">
            {next.mission}
          </Link>
        </h2>
        <p className="mt-2 text-slate-300">
          <LocalTime date={next.launchTime} />
        </p>

        <div className="mt-6">
          <Countdown launchTime={next.launchTime} />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <InfoCard title="Rocket" value={next.rocket} />
          <InfoCard title="Launch Site" value={next.location} />
          <InfoCard title="Agency" value={next.agency} />
        </div>

        <div className="mt-6">
          <LaunchButton />
        </div>
      </div>

      <div className="mt-8 grid items-start gap-6 md:grid-cols-2">
        <MissionSearchList launches={upcoming} />
        <LaunchOutlook launch={details} />
      </div>
    </>
  );
}

async function Apod() {
  const apod = await getApod();

  if (!apod) {
    return (
      <ApodCard>
        <p className="mt-4 text-slate-300">
          Today&apos;s picture is unavailable right now.
        </p>
      </ApodCard>
    );
  }

  return (
    <ApodCard>
      {apod.mediaType === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element -- remote image, host not fixed
        <img
          src={apod.url}
          alt={apod.title}
          loading="lazy"
          className="mt-4 max-h-[450px] w-full rounded-xl object-cover"
        />
      ) : (
        <a
          href={apod.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block rounded-xl border border-slate-700 bg-slate-800 p-6 text-blue-300 hover:underline"
        >
          Watch NASA APOD Video →
        </a>
      )}

      <h3 className="mt-4 text-2xl font-bold">{apod.title}</h3>
      <p className="mt-3 line-clamp-4 text-slate-300">{apod.explanation}</p>
    </ApodCard>
  );
}

function ApodCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">
        NASA Astronomy Picture of the Day
      </h2>
      {children}
    </div>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-800 p-4">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
