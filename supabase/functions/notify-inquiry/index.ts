// Emails the business when a new inquiry arrives.
// Called by a Supabase Database Webhook on INSERT into public.inquiries
// (Dashboard → Database → Webhooks), with header `x-webhook-secret`.
//
// Secrets (set with `supabase secrets set ...`):
//   WEBHOOK_SECRET   long random string, also added as a header on the webhook
//   RESEND_API_KEY   from resend.com (free tier)
//   NOTIFY_FROM      e.g. "BooBoo Travels <inquiries@yourdomain.com>" (domain verified in Resend)

import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

type InquiryRecord = Record<string, unknown> & { id: string; name: string; email: string; kind: string };

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default {
  // Auth is our shared secret (checked below), not a user session.
  fetch: withSupabase({ auth: "none", cors: "disabled" }, async (req, ctx) => {
    const secret = Deno.env.get("WEBHOOK_SECRET") ?? "";
    if (!secret || !timingSafeEqual(req.headers.get("x-webhook-secret") ?? "", secret)) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await req.json();
    if (payload?.type !== "INSERT" || payload?.table !== "inquiries") {
      return Response.json({ ok: true, ignored: true });
    }
    const r = payload.record as InquiryRecord;

    const { data: settings } = await ctx.supabaseAdmin.from("admin_settings").select("notify_email, notify_enabled").eq("id", 1).single();
    if (!settings?.notify_enabled || !settings.notify_email) {
      return Response.json({ ok: true, skipped: "notifications off or no email set" });
    }

    const apiKey = Deno.env.get("RESEND_API_KEY");
    const from = Deno.env.get("NOTIFY_FROM");
    if (!apiKey || !from) {
      return Response.json({ error: "RESEND_API_KEY or NOTIFY_FROM not set" }, { status: 500 });
    }

    const rows: [string, unknown][] = [
      ["Type", r.kind],
      ["Name", r.name],
      ["Email", r.email],
      ["Phone / WhatsApp", r.phone],
      ["Country", r.country],
      ["Tour", r.tour_slug],
      ["Arrival", r.arrival_date],
      ["Length", r.dates_note ?? (r.nights ? `${r.nights} nights` : null)],
      ["Travellers", r.adults != null ? `${r.adults} adults, ${r.children ?? 0} children` : null],
      ["Interests", Array.isArray(r.interests) ? (r.interests as string[]).join(", ") : null],
      ["Budget (US$ pp)", r.budget_usd],
      ["Message", r.message],
    ];
    const html = `<h2>New ${esc(r.kind)} inquiry from ${esc(r.name)}</h2><table cellpadding="6">${rows
      .filter(([, v]) => v !== null && v !== undefined && v !== "")
      .map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td style="white-space:pre-line">${esc(v)}</td></tr>`)
      .join("")}</table><p>Reply from the admin inbox or directly to this email.</p>`;

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [settings.notify_email],
        reply_to: r.email,
        subject: `New inquiry: ${r.name}${r.tour_slug ? ` · ${r.tour_slug}` : ""}`,
        html,
      }),
    });

    if (!res.ok) {
      console.error("Resend error", res.status, await res.text());
      return Response.json({ error: "Email failed" }, { status: 502 });
    }
    return Response.json({ ok: true });
  }),
};
