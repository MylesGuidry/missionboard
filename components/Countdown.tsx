"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
}

const currentSecond = () => Math.floor(Date.now() / 1000);
// The server's clock would not match the browser's, so render dashes until then.
const serverSecond = () => null;

export default function Countdown({ launchTime }: { launchTime: string }) {
  const now = useSyncExternalStore<number | null>(
    subscribe,
    currentSecond,
    serverSecond
  );

  const launchSecond = Math.floor(Date.parse(launchTime) / 1000);

  if (now !== null && launchSecond <= now) {
    return (
      <p className="rounded-2xl bg-slate-800 p-5 text-center text-2xl font-bold text-blue-300">
        Scheduled launch time has passed
      </p>
    );
  }

  const left = now === null ? null : launchSecond - now;

  return (
    <div role="timer" className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <Box label="Days" value={left && Math.floor(left / 86400)} />
      <Box label="Hours" value={left && Math.floor(left / 3600) % 24} />
      <Box label="Minutes" value={left && Math.floor(left / 60) % 60} />
      <Box label="Seconds" value={left && left % 60} />
    </div>
  );
}

function Box({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-2xl bg-slate-800 p-5 text-center">
      <p className="text-4xl font-bold tabular-nums text-blue-300 md:text-5xl">
        {value ?? "--"}
      </p>
      <p className="mt-2 text-sm uppercase tracking-widest text-slate-400">
        {label}
      </p>
    </div>
  );
}
