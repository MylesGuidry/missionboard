import type { Launch } from "@/lib/launches";

function icsDate(date: Date) {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "");
}

function escapeText(text: string) {
  return text
    .replace(/[\\;,]/g, (character) => `\\${character}`)
    .replace(/\r?\n/g, "\\n");
}

/** iCalendar lines are limited to 75 bytes; longer ones continue after a space. */
function fold(line: string) {
  const encoder = new TextEncoder();
  let folded = "";
  let length = 0;

  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      folded += "\r\n ";
      length = 1;
    }
    folded += character;
    length += size;
  }
  return folded;
}

export function launchToIcs(launch: Launch, url: string) {
  const start = new Date(launch.launchTime);
  const end = new Date(start.getTime() + 60 * 60 * 1000);

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//MissionBoard//Launches//EN",
    "BEGIN:VEVENT",
    `UID:${launch.id}@missionboard`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${escapeText(launch.mission)}`,
    `LOCATION:${escapeText(launch.location)}`,
    `DESCRIPTION:${escapeText(
      `Launch times often change. Check the latest: ${url}`
    )}`,
    `URL:${url}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Launch in 30 minutes",
    "TRIGGER:-PT30M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
