"use client";

import LocalTime from "@/components/LocalTime";
import SpaceButton from "@/components/SpaceButton";
import { createClient } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";
import Link from "next/link";
import { useEffect, useState } from "react";

type Comment = {
  id: string;
  mission_id: string;
  user_id: string | null;
  name: string;
  message: string;
  created_at: string;
};

const MAX_LENGTH = 2000;

export default function Discussion({ missionId }: { missionId: string }) {
  const user = useUser();
  const userId = user?.id;
  const [comments, setComments] = useState<Comment[] | null>(null);
  // undefined while loading, "" if the user has not chosen one.
  const [username, setUsername] = useState<string | undefined>(undefined);
  const [message, setMessage] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  function addComment(comment: Comment) {
    setComments((current) =>
      current?.some((item) => item.id === comment.id)
        ? current
        : [comment, ...(current ?? [])]
    );
  }

  function removeComment(id: string) {
    setComments((current) => current && current.filter((c) => c.id !== id));
  }

  useEffect(() => {
    const supabase = createClient();

    async function loadComments() {
      const { data, error } = await supabase
        .from("comments")
        .select("*")
        .eq("mission_id", missionId)
        .order("created_at", { ascending: false });

      if (error) {
        setError("Couldn't load comments. Refresh to try again.");
      } else {
        setComments(data);
      }
    }

    loadComments();

    const channel = supabase
      .channel(`comments:${missionId}`)
      .on<Comment>(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `mission_id=eq.${missionId}`,
        },
        (payload) => addComment(payload.new)
      )
      // Delete events carry only the id, so they can't be filtered by mission.
      .on<Comment>(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "comments" },
        (payload) => payload.old.id && removeComment(payload.old.id)
      )
      .subscribe((status) => {
        // Catch anything posted between the first load and going live.
        if (status === "SUBSCRIBED") loadComments();
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [missionId]);

  useEffect(() => {
    if (!userId) return;

    async function loadUsername() {
      const { data } = await createClient()
        .from("profiles")
        .select("username")
        .eq("id", userId)
        .maybeSingle();
      setUsername(data?.username ?? "");
    }

    loadUsername();
  }, [userId]);

  async function postComment(event: React.FormEvent) {
    event.preventDefault();
    if (!userId || !username || !message.trim()) return;

    setPosting(true);
    setError("");
    const { data, error } = await createClient()
      .from("comments")
      .insert({
        mission_id: missionId,
        user_id: userId,
        name: username,
        message: message.trim(),
      })
      .select()
      .single();
    setPosting(false);

    if (error) {
      setError("Couldn't post your comment. Try again.");
      return;
    }
    setMessage("");
    addComment(data);
  }

  async function deleteComment(id: string) {
    if (!window.confirm("Delete this comment?")) return;

    setError("");
    const { error } = await createClient().from("comments").delete().eq("id", id);
    if (error) {
      setError("Couldn't delete your comment. Try again.");
    } else {
      removeComment(id);
    }
  }

  return (
    <>
      <div className="mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-6">
        {user === null ? (
          <p className="text-slate-300">
            <Link href="/login" className="text-blue-300 hover:underline">
              Log in
            </Link>{" "}
            to join the discussion.
          </p>
        ) : username === "" ? (
          <p className="text-slate-300">
            <Link href="/profile" className="text-blue-300 hover:underline">
              Choose a username
            </Link>{" "}
            before you post. It&apos;s shown next to your comments.
          </p>
        ) : username ? (
          <form onSubmit={postComment}>
            <p className="mb-4 text-sm text-slate-400">
              Posting as{" "}
              <span className="font-semibold text-blue-300">{username}</span>
            </p>
            <textarea
              aria-label="Comment"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={MAX_LENGTH}
              placeholder="Share your thoughts about this mission..."
              className="h-32 w-full rounded-xl bg-slate-800 p-4 text-white"
            />
            <div className="mt-4">
              <SpaceButton disabled={posting || !message.trim()}>
                {posting ? "Posting…" : "Post Comment"}
              </SpaceButton>
            </div>
          </form>
        ) : (
          <p className="text-slate-400">Loading…</p>
        )}

        {error && (
          <p role="alert" className="mt-4 text-red-300">
            {error}
          </p>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {comments?.length === 0 && (
          <p className="text-slate-400">No comments yet. Start the discussion.</p>
        )}
        {comments?.map((comment) => (
          <article
            key={comment.id}
            className="rounded-2xl border border-slate-700 bg-slate-900 p-4"
          >
            <div className="flex flex-wrap items-baseline gap-x-3">
              <p className="font-semibold text-blue-300">{comment.name}</p>
              <p className="text-sm text-slate-400">
                <LocalTime date={comment.created_at} />
              </p>
              {userId && comment.user_id === userId && (
                <button
                  onClick={() => deleteComment(comment.id)}
                  className="ml-auto text-sm text-red-300 hover:underline"
                >
                  Delete
                </button>
              )}
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-slate-300">
              {comment.message}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
