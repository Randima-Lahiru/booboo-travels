// "Publish changes" button in the admin.
// Checks that the caller is a signed-in admin, then triggers the Cloudflare
// Pages deploy hook so the static site is rebuilt from the database.
//
// Secrets (set with `supabase secrets set ...`):
//   CLOUDFLARE_DEPLOY_HOOK_URL  https://api.cloudflare.com/client/v4/pages/webhooks/deploy_hooks/...

import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const MIN_SECONDS_BETWEEN_BUILDS = 60;

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") {
      return Response.json({ error: "Use POST" }, { status: 405 });
    }

    // Admin check runs as the caller, so it uses the same rule as RLS.
    const { data: isAdmin, error: adminErr } = await ctx.supabase.rpc("is_admin");
    if (adminErr || isAdmin !== true) {
      return Response.json({ error: "Only admins can publish" }, { status: 403 });
    }

    const hook = Deno.env.get("CLOUDFLARE_DEPLOY_HOOK_URL");
    if (!hook) {
      return Response.json({ error: "CLOUDFLARE_DEPLOY_HOOK_URL is not set" }, { status: 500 });
    }

    // Avoid stacking builds when the button is pressed repeatedly.
    const { data: last } = await ctx.supabaseAdmin
      .from("publish_log")
      .select("created_at")
      .eq("status", "requested")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (last && Date.now() - new Date(last.created_at).getTime() < MIN_SECONDS_BETWEEN_BUILDS * 1000) {
      return Response.json({ ok: true, skipped: true, message: "A rebuild was started less than a minute ago." });
    }

    const res = await fetch(hook, { method: "POST" });
    const ok = res.ok;
    await ctx.supabaseAdmin.from("publish_log").insert({
      requested_by: ctx.userClaims?.id ?? null,
      status: ok ? "requested" : "failed",
      detail: ok ? null : `Cloudflare responded ${res.status}`,
    });

    if (!ok) {
      return Response.json({ error: `Deploy hook failed (${res.status})` }, { status: 502 });
    }
    return Response.json({ ok: true });
  }),
};
