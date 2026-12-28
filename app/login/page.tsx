"use client";

import { createClient } from "@/lib/supabaseClient";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const supabase = createClient();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function signUp() {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage("Check your email to confirm your account.");
  }

  async function signIn(event: React.FormEvent) {
    event.preventDefault();

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <section className="mx-auto max-w-md">
        <Link href="/dashboard" className="text-blue-300 hover:underline">
          ← Back to Dashboard
        </Link>

        <form
          onSubmit={signIn}
          className="mt-8 rounded-2xl border border-slate-700 bg-slate-900 p-6"
        >
          <h1 className="text-3xl font-bold">MissionBoard Login</h1>

          <input
            className="mt-6 w-full rounded-xl bg-slate-800 p-4 text-white"
            placeholder="Email"
            aria-label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <input
            className="mt-4 w-full rounded-xl bg-slate-800 p-4 text-white"
            placeholder="Password"
            aria-label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <div className="mt-6 flex gap-3">
            <button
              type="submit"
              className="rounded-xl bg-blue-500 px-5 py-3 font-semibold hover:bg-blue-600"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={signUp}
              className="rounded-xl border border-slate-600 px-5 py-3 font-semibold hover:bg-slate-800"
            >
              Sign Up
            </button>
          </div>

          {message && (
            <p role="status" className="mt-4 text-slate-300">
              {message}
            </p>
          )}
        </form>
      </section>
    </main>
  );
}
