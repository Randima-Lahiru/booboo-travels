"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";

const inputCls = "min-h-11 w-full rounded-md border border-[#cfc9bc] bg-white px-3 text-[15px] focus:border-ink focus:outline-2 focus:outline-gold";

export default function AdminLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "reset">("login");
  const [message, setMessage] = useState<{ kind: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const supabase = getBrowserSupabase();

  async function onLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
    setBusy(false);
    if (error) {
      setMessage({ kind: "error", text: "That email and password don't match an admin account." });
      return;
    }
    router.replace("/admin/");
  }

  async function onReset(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    await supabase.auth.resetPasswordForEmail(String(form.get("email")), { redirectTo: `${window.location.origin}/admin/reset/` });
    setBusy(false);
    // Same message whether or not the account exists.
    setMessage({ kind: "ok", text: "If that email belongs to an admin, a reset link is on its way. It expires in one hour." });
  }

  return (
    <main className="flex min-h-dvh flex-wrap">
      <div className="relative hidden min-h-dvh flex-[1_1_520px] flex-col justify-between overflow-hidden bg-ink p-12 text-porcelain lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/haputale-fog.jpg" alt="" className="absolute inset-0 size-full object-cover opacity-35" />
        <span className="relative flex items-center gap-3.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/booboo-badge.png" alt="" width={64} height={64} className="size-16 rounded-full" />
          <span className="font-display text-2xl">BooBoo Travels</span>
        </span>
        <p className="relative max-w-md font-display text-4xl leading-tight">Edit tours, photos and every word on the site. Publish when you&apos;re ready.</p>
      </div>

      <div className="flex flex-[1_1_420px] items-center justify-center px-5 py-12">
        <div className="flex w-full max-w-sm flex-col gap-7">
          <div>
            <h1 className="font-display text-4xl">{mode === "login" ? "Sign in" : "Reset password"}</h1>
            <p className="mt-2 text-mute">For BooBoo Travels staff only.</p>
          </div>

          {!supabase && <p className="rounded-md bg-[#fbf1dd] p-3.5 text-sm text-[#6b4a0c]">Supabase is not connected yet. Add the keys to .env.local (see README).</p>}

          {message && (
            <p role={message.kind === "error" ? "alert" : "status"} className={`rounded-md p-3.5 text-sm ${message.kind === "error" ? "bg-[#fbe3de] text-[#9a3423]" : "bg-[#dff0e6] text-[#1f6b45]"}`}>
              {message.text}
            </p>
          )}

          {mode === "login" ? (
            <form onSubmit={onLogin} className="flex flex-col gap-4.5">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Email
                <input className={inputCls} name="email" type="email" autoComplete="username" required />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Password
                <span className="relative">
                  <input className={`${inputCls} pr-16`} name="password" type={showPass ? "text" : "password"} autoComplete="current-password" required />
                  <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-gold-text">
                    {showPass ? "Hide" : "Show"}
                  </button>
                </span>
              </label>
              <button type="submit" disabled={busy || !supabase} className="min-h-12 rounded-md bg-ink font-medium text-white hover:bg-ink-2 disabled:opacity-50">
                {busy ? "Signing in…" : "Sign in"}
              </button>
              <button type="button" onClick={() => (setMode("reset"), setMessage(null))} className="self-start text-sm text-gold-text underline underline-offset-3">
                Forgot password?
              </button>
            </form>
          ) : (
            <form onSubmit={onReset} className="flex flex-col gap-4.5">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Email
                <input className={inputCls} name="email" type="email" autoComplete="username" required />
              </label>
              <button type="submit" disabled={busy || !supabase} className="min-h-12 rounded-md bg-ink font-medium text-white disabled:opacity-50">
                Send reset link
              </button>
              <button type="button" onClick={() => (setMode("login"), setMessage(null))} className="self-start text-sm text-gold-text underline underline-offset-3">
                Back to sign in
              </button>
            </form>
          )}

          <p className="border-t border-line pt-4 text-[13px] text-mute">There is no public sign-up. New admins are invited from the Supabase dashboard.</p>
          <Link href="/" className="text-sm text-mute">
            ← Back to the website
          </Link>
        </div>
      </div>
    </main>
  );
}
