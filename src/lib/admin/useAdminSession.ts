"use client";

import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { getBrowserSupabase } from "@/lib/supabase/browser";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export type AdminState =
  | { status: "loading" }
  | { status: "unconfigured" }
  | { status: "signed-out" }
  | { status: "not-admin"; session: Session }
  | { status: "admin"; session: Session };

/**
 * Tracks the Supabase session and whether the user is on the admin list
 * (public.is_admin()). The database enforces access through RLS either way;
 * this only decides what the admin UI shows.
 */
export function useAdminSession(): AdminState {
  const [state, setState] = useState<AdminState>(() => (isSupabaseConfigured ? { status: "loading" } : { status: "unconfigured" }));

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    let cancelled = false;

    async function evaluate(session: Session | null) {
      if (!session) {
        if (!cancelled) setState({ status: "signed-out" });
        return;
      }
      const { data, error } = await supabase!.rpc("is_admin");
      if (cancelled) return;
      setState(!error && data === true ? { status: "admin", session } : { status: "not-admin", session });
    }

    supabase.auth.getSession().then(({ data }) => evaluate(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer the RPC so it doesn't run inside the auth callback.
      setTimeout(() => evaluate(session), 0);
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
