"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

/** Landing page for the password-reset / invite email link. Supabase reads the token from the URL. */
export default function AdminResetPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    if (password.length < 10) {
      setError("Use at least 10 characters.");
      return;
    }
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setError("This link has expired or was already used. Request a new one from the sign-in page.");
      return;
    }
    router.replace("/admin/");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-5">
      <form onSubmit={onSubmit} className="flex w-full max-w-sm flex-col gap-5">
        <h1 className="font-display text-4xl">Set a new password</h1>
        {error && (
          <p role="alert" className="rounded-md bg-[#fbe3de] p-3.5 text-sm text-[#9a3423]">
            {error}
          </p>
        )}
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          New password
          <input name="password" type="password" autoComplete="new-password" minLength={10} required className="min-h-11 rounded-md border border-[#cfc9bc] bg-white px-3" />
        </label>
        <button type="submit" disabled={busy} className="min-h-12 rounded-md bg-ink font-medium text-white disabled:opacity-50">
          Save password
        </button>
      </form>
    </main>
  );
}
