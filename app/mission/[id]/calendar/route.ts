import { launchToIcs } from "@/lib/calendar";
import { getLaunch } from "@/lib/launches";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let launch;
  try {
    launch = await getLaunch(id);
  } catch {
    return new Response("Launch data is unavailable. Try again shortly.", {
      status: 503,
    });
  }
  if (!launch) return new Response("Launch not found", { status: 404 });

  const url = new URL(`/mission/${launch.id}`, request.url).toString();

  return new Response(launchToIcs(launch, url), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="launch.ics"',
    },
  });
}
