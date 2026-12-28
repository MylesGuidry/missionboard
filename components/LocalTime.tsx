"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** A date in the visitor's own time zone. The server renders UTC first. */
export default function LocalTime({ date }: { date: string }) {
  const inBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  return (
    <time dateTime={date}>
      {new Date(date).toLocaleString(inBrowser ? undefined : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
        timeZone: inBrowser ? undefined : "UTC",
      })}
    </time>
  );
}
