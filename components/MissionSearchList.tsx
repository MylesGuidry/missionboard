"use client";

import LocalTime from "@/components/LocalTime";
import type { Launch } from "@/lib/launches";
import Link from "next/link";
import { useState } from "react";

const filterKeys = ["agency", "rocket", "location"] as const;
type FilterKey = (typeof filterKeys)[number];

const filterLabels: Record<FilterKey, string> = {
  agency: "All agencies",
  rocket: "All rockets",
  location: "All launch sites",
};

const noFilters = { agency: "", rocket: "", location: "" };

export default function MissionSearchList({
  launches,
}: {
  launches: Launch[];
}) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<FilterKey, string>>(noFilters);

  const term = search.trim().toLowerCase();
  const isFiltering = term !== "" || filterKeys.some((key) => filters[key]);

  const filtered = launches.filter(
    (launch) =>
      filterKeys.every((key) => !filters[key] || launch[key] === filters[key]) &&
      [launch.mission, launch.rocket, launch.location, launch.agency].some(
        (value) => value.toLowerCase().includes(term)
      )
  );

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="text-xl font-semibold">Upcoming Missions</h2>

      <input
        type="search"
        aria-label="Search missions"
        placeholder="Search missions..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="mt-4 w-full rounded-lg bg-slate-800 p-3"
      />

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {filterKeys.map((key) => (
          <select
            key={key}
            aria-label={filterLabels[key]}
            value={filters[key]}
            onChange={(event) =>
              setFilters({ ...filters, [key]: event.target.value })
            }
            className="w-full min-w-0 rounded-lg bg-slate-800 p-3 text-sm"
          >
            <option value="">{filterLabels[key]}</option>
            {[...new Set(launches.map((launch) => launch[key]))]
              .sort()
              .map((value) => (
                <option key={value}>{value}</option>
              ))}
          </select>
        ))}
      </div>

      <div className="mt-3 flex justify-between text-sm text-slate-400">
        <p aria-live="polite">
          {filtered.length} of {launches.length} missions
        </p>
        {isFiltering && (
          <button
            onClick={() => {
              setSearch("");
              setFilters(noFilters);
            }}
            className="text-blue-300 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      <div className="mt-4 max-h-[450px] space-y-3 overflow-y-auto">
        {filtered.map((launch) => (
          <Link
            key={launch.id}
            href={`/mission/${launch.id}`}
            // Prefetching 50 missions would use up the launch API's rate limit.
            prefetch={false}
            className="block rounded-lg border border-slate-700 bg-slate-800 p-4 transition hover:bg-slate-700"
          >
            <h3 className="font-semibold">{launch.mission}</h3>
            <p className="mt-1 text-sm text-slate-400">🚀 {launch.rocket}</p>
            <p className="text-sm text-slate-400">📍 {launch.location}</p>
            <p className="text-sm text-slate-400">🛰 {launch.agency}</p>
            <p className="mt-2 text-xs text-slate-400">
              <LocalTime date={launch.launchTime} />
            </p>
          </Link>
        ))}

        {filtered.length === 0 && (
          <p className="text-slate-400">No missions found.</p>
        )}
      </div>
    </div>
  );
}
