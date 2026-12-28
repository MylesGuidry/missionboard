import { cache } from "react";

const API = "https://ll.thespacedevs.com/2.3.0/launches";

// The free Launch Library tier allows 15 requests an hour, so responses are
// cached for 30 minutes and shared between pages.
const REVALIDATE_SECONDS = 1800;

export type Launch = {
  id: string;
  mission: string;
  agency: string;
  rocket: string;
  location: string;
  status: string;
  launchTime: string;
  image: string | null;
  description: string | null;
  /** Chance of acceptable weather, 0-100. Null when no forecast is published. */
  weatherProbability: number | null;
  weatherConcerns: string | null;
};

export type LaunchDetails = Launch & {
  agencyRecord: { successes: number; total: number } | null;
  webcasts: { url: string; title: string }[];
};

type ApiLaunch = {
  id: string;
  name: string;
  net: string;
  status?: { name?: string } | null;
  image?: { image_url?: string } | string | null;
  probability?: number | null;
  weather_concerns?: string | null;
  mission?: { description?: string | null } | null;
  rocket?: { configuration?: { name?: string } | null } | null;
  pad?: { location?: { name?: string } | null } | null;
  launch_service_provider?: {
    name?: string;
    total_launch_count?: number | null;
    successful_launches?: number | null;
  } | null;
  vid_urls?: { url?: string; title?: string | null }[] | null;
};

function toLaunch(launch: ApiLaunch): Launch {
  const { probability, image } = launch;

  return {
    id: launch.id,
    mission: launch.name,
    agency: launch.launch_service_provider?.name ?? "Unknown Agency",
    rocket: launch.rocket?.configuration?.name ?? "Unknown Rocket",
    location: launch.pad?.location?.name ?? "Unknown Location",
    status: launch.status?.name ?? "Unknown Status",
    launchTime: launch.net,
    image: (typeof image === "string" ? image : image?.image_url) || null,
    description: launch.mission?.description || null,
    // The API uses -1 as well as null for "no forecast".
    weatherProbability:
      typeof probability === "number" && probability >= 0 ? probability : null,
    weatherConcerns: launch.weather_concerns || null,
  };
}

function toLaunchDetails(launch: ApiLaunch): LaunchDetails {
  const provider = launch.launch_service_provider;
  const total = provider?.total_launch_count ?? 0;

  return {
    ...toLaunch(launch),
    agencyRecord:
      total > 0 && typeof provider?.successful_launches === "number"
        ? { successes: provider.successful_launches, total }
        : null,
    webcasts: (launch.vid_urls ?? []).flatMap(({ url, title }) =>
      url && /^https?:\/\//.test(url)
        ? [{ url, title: title || "Watch webcast" }]
        : []
    ),
  };
}

function apiFetch(path: string) {
  return fetch(`${API}${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(10_000),
  });
}

/** Upcoming launches, soonest first. Throws if the API is unavailable. */
export const getUpcomingLaunches = cache(async (): Promise<Launch[]> => {
  const response = await apiFetch("/upcoming/?limit=50");

  if (!response.ok) {
    throw new Error(`Failed to fetch launch data (${response.status})`);
  }

  const data: { results: ApiLaunch[] } = await response.json();
  return data.results.map(toLaunch);
});

/**
 * One launch, or null if it does not exist. If the detail request fails, for
 * example because of rate limiting, falls back to the upcoming list.
 */
export const getLaunch = cache(
  async (id: string): Promise<LaunchDetails | null> => {
    // Don't spend a rate-limited request on something that can't be a launch.
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

    try {
      const response = await apiFetch(`/${id}/`);
      if (response.status === 404) return null;
      if (!response.ok) {
        throw new Error(`Failed to fetch launch (${response.status})`);
      }
      return toLaunchDetails(await response.json());
    } catch (error) {
      const upcoming = await getUpcomingLaunches().catch(() => []);
      const launch = upcoming.find((item) => item.id === id);
      if (!launch) throw error;
      return { ...launch, agencyRecord: null, webcasts: [] };
    }
  }
);

/** The first launch still ahead of us; the API also lists recent ones. */
export function findNextLaunch(launches: Launch[]): Launch | undefined {
  const now = Date.now();
  return (
    launches.find((launch) => Date.parse(launch.launchTime) > now) ??
    launches[0]
  );
}
