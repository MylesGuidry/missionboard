"use client";

import { createClient } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Props = {
  missionId: string;
  missionName: string;
};

export default function FavoriteButton({ missionId, missionName }: Props) {
  const user = useUser();
  const userId = user?.id;
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!userId) return;

    async function checkFavorite() {
      const { data } = await createClient()
        .from("favorites")
        .select("id")
        .eq("user_id", userId)
        .eq("mission_id", missionId)
        .limit(1);
      setIsFavorite(!!data?.length);
    }

    checkFavorite();
  }, [userId, missionId]);

  async function toggleFavorite() {
    if (!userId) {
      router.push("/login");
      return;
    }

    setSaving(true);
    const favorites = createClient().from("favorites");
    const { error } = isFavorite
      ? await favorites
          .delete()
          .eq("user_id", userId)
          .eq("mission_id", missionId)
      : await favorites.insert({
          user_id: userId,
          mission_id: missionId,
          mission_name: missionName,
        });

    setSaving(false);
    setFailed(!!error);
    if (!error) setIsFavorite(!isFavorite);
  }

  return (
    <div className="text-right">
      <button
        onClick={toggleFavorite}
        disabled={saving || user === undefined}
        aria-pressed={isFavorite}
        className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {isFavorite ? "★ Favorited" : "☆ Favorite"}
      </button>
      {failed && (
        <p role="alert" className="mt-2 text-sm text-red-300">
          Couldn&apos;t save. Try again.
        </p>
      )}
    </div>
  );
}
