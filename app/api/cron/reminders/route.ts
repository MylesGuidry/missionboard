import { getUpcomingLaunches } from "@/lib/launches";
import { createClient } from "@supabase/supabase-js";

// Runs daily (see vercel.json). The extra hour covers late cron starts;
// reminders_sent prevents the overlap from sending anything twice.
const WINDOW_MS = 25 * 60 * 60 * 1000;

const UNIQUE_VIOLATION = "23505";

export async function GET(request: Request) {
  const {
    CRON_SECRET,
    RESEND_API_KEY,
    REMINDER_FROM_EMAIL,
    SUPABASE_SERVICE_ROLE_KEY,
    VERCEL_PROJECT_PRODUCTION_URL,
  } = process.env;

  if (
    !CRON_SECRET ||
    request.headers.get("authorization") !== `Bearer ${CRON_SECRET}`
  ) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!RESEND_API_KEY || !REMINDER_FROM_EMAIL || !SUPABASE_SERVICE_ROLE_KEY) {
    return new Response("Email reminders are not configured", { status: 503 });
  }

  // The service role bypasses row level security. Keep it on the server.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  );
  const origin = VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${VERCEL_PROJECT_PRODUCTION_URL}`
    : new URL(request.url).origin;

  const now = Date.now();
  const launches = (await getUpcomingLaunches()).filter((launch) => {
    const time = Date.parse(launch.launchTime);
    return time > now && time <= now + WINDOW_MS;
  });
  if (launches.length === 0) return Response.json({ sent: 0, failed: 0 });

  const { data: favorites, error: favoritesError } = await supabase
    .from("favorites")
    .select("user_id, mission_id")
    .in(
      "mission_id",
      launches.map((launch) => launch.id)
    );
  if (favoritesError) throw favoritesError;

  const { data: optedIn, error: profilesError } = await supabase
    .from("profiles")
    .select("id")
    .eq("email_reminders", true)
    .in("id", [...new Set(favorites.map((favorite) => favorite.user_id))]);
  if (profilesError) throw profilesError;

  const optedInIds = new Set(optedIn.map((profile) => profile.id));
  let sent = 0;
  let failed = 0;

  for (const { user_id, mission_id } of favorites) {
    const launch = launches.find((item) => item.id === mission_id);
    if (!launch || !optedInIds.has(user_id)) continue;

    // Record it first, so overlapping runs can't both send.
    const { error: claimError } = await supabase
      .from("reminders_sent")
      .insert({ user_id, mission_id });
    if (claimError) {
      if (claimError.code !== UNIQUE_VIOLATION) {
        console.error("Could not record reminder:", claimError.message);
        failed++;
      }
      continue;
    }

    try {
      const { data, error } = await supabase.auth.admin.getUserById(user_id);
      if (error || !data.user.email) throw error ?? new Error("No email");

      const time = new Date(launch.launchTime).toUTCString();
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: REMINDER_FROM_EMAIL,
          to: data.user.email,
          subject: `Launching soon: ${launch.mission}`,
          text: [
            `${launch.mission} is scheduled for ${time}.`,
            `Launch times often change. Check the latest: ${origin}/mission/${launch.id}`,
            `To stop these emails, turn off reminders in your profile: ${origin}/profile`,
          ].join("\n\n"),
        }),
      });
      if (!response.ok) throw new Error(`Resend returned ${response.status}`);
      sent++;
    } catch (error) {
      console.error("Could not send reminder:", error);
      failed++;
      // Release it so the next run can retry.
      await supabase
        .from("reminders_sent")
        .delete()
        .match({ user_id, mission_id });
    }
  }

  return Response.json({ sent, failed });
}
