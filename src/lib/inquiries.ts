"use client";

import { getBrowserSupabase } from "@/lib/supabase/browser";
import type { InquiryInput } from "@/lib/types";

export type SubmitResult = { ok: true; simulated?: boolean } | { ok: false; error: string };

/**
 * Saves a website inquiry. Visitors can only INSERT (see RLS in the migration);
 * the admin inbox reads them, and a database webhook emails the business.
 *
 * `honeypot` is the value of a hidden field humans never fill in.
 */
export async function submitInquiry(input: InquiryInput, honeypot = ""): Promise<SubmitResult> {
  if (honeypot.trim() !== "") return { ok: true }; // quietly drop bots

  const supabase = getBrowserSupabase();
  if (!supabase) {
    console.info("[inquiry] Supabase is not configured; not sent.", input);
    return { ok: true, simulated: true };
  }

  const { error } = await supabase.from("inquiries").insert({
    ...input,
    name: input.name.trim(),
    email: input.email.trim(),
    source_page: input.source_page ?? (typeof window !== "undefined" ? window.location.pathname : null),
  });

  if (error) {
    console.error("[inquiry] insert failed", error);
    return { ok: false, error: "We couldn't send your message. Please try again, or contact us on WhatsApp." };
  }
  return { ok: true };
}
