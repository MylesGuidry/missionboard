"use client";

import { createClient } from "@/lib/supabaseClient";
import { useUser } from "@/lib/useUser";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function UserNav() {
  const user = useUser();
  const pathname = usePathname();
  const [username, setUsername] = useState("");
  const userId = user?.id;

  // Also reruns on navigation, to pick up a username changed on the profile.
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
  }, [userId, pathname]);

  if (pathname === "/login" || user === undefined) return null;

  return (
    <div className="fixed right-4 top-4 z-50 md:right-6 md:top-6">
      <Link
        href={user ? "/profile" : "/login"}
        className="block max-w-56 truncate rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-blue-300 shadow hover:bg-slate-800"
      >
        {user ? username || user.email || "Account" : "Login"}
      </Link>
    </div>
  );
}
