"use client";

import LocalTime from "@/components/LocalTime";
import { createClient } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Favorite = {
  id: string;
  mission_id: string;
  mission_name: string;
  created_at: string;
};

type Comment = {
  id: string;
  mission_id: string;
  message: string;
  created_at: string;
};

const UNIQUE_VIOLATION = "23505";

export default function ProfilePage() {
  const user = useUser();
  const userId = user?.id;
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [emailReminders, setEmailReminders] = useState(false);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!userId) return;

    async function loadProfile() {
      const supabase = createClient();
      const [profile, favorites, comments] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase
          .from("favorites")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("comments")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);

      if (profile.error || favorites.error || comments.error) {
        setStatus("Couldn't load your whole profile. Refresh to try again.");
      }
      setUsername(profile.data?.username ?? "");
      setEmailReminders(profile.data?.email_reminders ?? false);
      setFavorites(favorites.data ?? []);
      setComments(comments.data ?? []);
      // Without the saved profile, saving could overwrite it with blanks.
      setLoaded(!profile.error);
    }

    loadProfile();
  }, [userId]);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!userId) return;

    const newUsername = username.trim();
    if (newUsername.length < 3) {
      setStatus("Usernames need at least 3 characters.");
      return;
    }

    setSaving(true);
    const { error } = await createClient().from("profiles").upsert({
      id: userId,
      username: newUsername,
      email_reminders: emailReminders,
    });
    setSaving(false);

    if (!error) {
      setUsername(newUsername);
      setStatus("Profile saved.");
    } else if (error.code === UNIQUE_VIOLATION) {
      setStatus("That username is taken. Try another.");
    } else {
      setStatus("Couldn't save your profile. Try again.");
    }
  }

  async function logout() {
    await createClient().auth.signOut();
    router.push("/login");
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-950 p-4 pt-20 text-white md:p-8">
        <div className="mx-auto max-w-4xl">
          <Link href="/dashboard" className="text-blue-300 hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="mt-6 text-4xl font-bold">Profile</h1>
          <p className="mt-4 text-slate-300">
            {user === undefined ? (
              "Loading…"
            ) : (
              <>
                <Link href="/login" className="text-blue-300 hover:underline">
                  Log in
                </Link>{" "}
                to see your profile.
              </>
            )}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 p-4 pt-20 text-white md:p-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/dashboard" className="text-blue-300 hover:underline">
          ← Back to Dashboard
        </Link>

        <div className="mt-6 flex items-center justify-between">
          <h1 className="text-4xl font-bold">Profile</h1>
          <button
            onClick={logout}
            className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
          >
            Log Out
          </button>
        </div>

        <form
          onSubmit={saveProfile}
          className="mt-8 rounded-3xl border border-slate-700 bg-slate-900 p-6"
        >
          <p className="text-slate-400">Email</p>
          <p className="mt-1 break-words">{user.email}</p>

          <label htmlFor="username" className="mt-6 block text-slate-400">
            Username
          </label>
          <input
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            maxLength={24}
            required
            className="mt-2 w-full rounded-lg bg-slate-800 p-3"
          />
          <p className="mt-2 text-sm text-slate-400">
            Shown publicly next to your comments.
          </p>

          <label className="mt-6 flex items-center gap-3">
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(event) => setEmailReminders(event.target.checked)}
              className="h-5 w-5"
            />
            Email me the day before a favorite mission launches
          </label>

          <button
            type="submit"
            disabled={!loaded || saving}
            className="mt-6 rounded-lg bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Profile"}
          </button>

          {status && (
            <p role="status" className="mt-4 text-slate-300">
              {status}
            </p>
          )}
        </form>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          <Stat label="Favorite Missions" value={favorites.length} />
          <Stat label="Comments Posted" value={comments.length} />
          <Stat
            label="Member Since"
            value={new Date(user.created_at).toLocaleDateString(undefined, {
              month: "short",
              year: "numeric",
            })}
          />
        </div>

        <Section title="Favorite Launches">
          {favorites.length === 0 && (
            <p className="text-slate-400">
              You have not favorited any missions yet.
            </p>
          )}
          {favorites.map((favorite) => (
            <Link
              key={favorite.id}
              href={`/mission/${favorite.mission_id}`}
              prefetch={false}
              className="block rounded-2xl border border-slate-700 bg-slate-800 p-5 transition hover:border-blue-500 hover:bg-slate-700"
            >
              <p className="text-xl font-bold">{favorite.mission_name}</p>
              <p className="mt-2 text-sm text-slate-400">
                Saved <LocalTime date={favorite.created_at} />
              </p>
            </Link>
          ))}
        </Section>

        <Section title="Recent Comments">
          {comments.length === 0 && (
            <p className="text-slate-400">No comments yet.</p>
          )}
          {comments.map((comment) => (
            <Link
              key={comment.id}
              href={
                comment.mission_id === "general"
                  ? "/discussion"
                  : `/discussion?mission=${comment.mission_id}`
              }
              prefetch={false}
              className="block rounded-xl bg-slate-800 p-4 hover:bg-slate-700"
            >
              <p className="whitespace-pre-wrap break-words">
                {comment.message}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                <LocalTime date={comment.created_at} />
              </p>
            </Link>
          ))}
        </Section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-3 text-4xl font-bold text-blue-300">{value}</p>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8 rounded-3xl border border-slate-700 bg-slate-900 p-6">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className="mt-4 space-y-3">{children}</div>
    </section>
  );
}
