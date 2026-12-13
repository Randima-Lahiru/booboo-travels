"use client";

import { useState } from "react";
import { submitInquiry } from "@/lib/inquiries";
import type { Pages } from "@/lib/pages";
import type { InquiryKind } from "@/lib/types";

type Props = {
  kind: InquiryKind;
  /** Labels and messages (Admin → Inquiry forms). */
  copy: Pages["forms"];
  tourSlug?: string;
  withInterests?: boolean;
  submitLabel?: string;
  messagePlaceholder?: string;
};

type Status = { state: "idle" } | { state: "sending" } | { state: "sent"; simulated?: boolean } | { state: "error"; message: string };

export function InquiryForm({ kind, copy, tourSlug, withInterests = true, submitLabel, messagePlaceholder }: Props) {
  const [interests, setInterests] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nights = String(form.get("nights") ?? "");
    setStatus({ state: "sending" });
    const res = await submitInquiry(
      {
        kind,
        tour_slug: tourSlug ?? null,
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        arrival_date: String(form.get("arrival") ?? "") || null,
        dates_note: nights || null,
        interests,
        message: String(form.get("message") ?? "") || null,
      },
      String(form.get("company") ?? ""),
    );
    setStatus(res.ok ? { state: "sent", simulated: res.simulated } : { state: "error", message: copy.error_message || res.error });
  }

  if (status.state === "sent") {
    return (
      <div role="status" className="flex max-w-lg flex-col gap-4">
        <span className="eyebrow">{copy.success_eyebrow}</span>
        <p className="display-3">{copy.success_title}</p>
        {status.simulated && <p className="text-sm text-mute">Development mode: Supabase is not connected, so nothing was saved.</p>}
        <button type="button" className="btn btn-ghost self-start" onClick={() => setStatus({ state: "idle" })}>
          {copy.send_another_label}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex max-w-xl flex-col gap-6" aria-label="Tour inquiry">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="field">
          {copy.name_label}
          <input name="name" type="text" autoComplete="name" required maxLength={200} />
        </label>
        <label className="field">
          {copy.email_label}
          <input name="email" type="email" autoComplete="email" required maxLength={320} />
        </label>
        <label className="field">
          {copy.arrival_label}
          <input name="arrival" type="date" />
        </label>
        <label className="field">
          {copy.length_label}
          <select name="nights" defaultValue={copy.length_options[1] ?? copy.length_options[0]}>
            {copy.length_options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>

      {withInterests && copy.interests.length > 0 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="field mb-3">{copy.interests_label}</legend>
          <div className="flex flex-wrap gap-2.5">
            {copy.interests.map((i) => {
              const on = interests.includes(i);
              return (
                <button key={i} type="button" className="chip" aria-pressed={on} onClick={() => setInterests(on ? interests.filter((x) => x !== i) : [...interests, i])}>
                  {i}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <label className="field">
        {copy.message_label}
        <textarea name="message" maxLength={5000} placeholder={messagePlaceholder || copy.message_placeholder} />
      </label>

      {/* Spam trap: hidden from people, filled in by bots */}
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      {status.state === "error" && (
        <p role="alert" className="text-sm text-error">
          {status.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-solid" disabled={status.state === "sending"}>
          {status.state === "sending" ? copy.sending_label : submitLabel || copy.submit_label}
        </button>
        {copy.reply_note && <span className="text-[13px] text-mute">{copy.reply_note}</span>}
      </div>
    </form>
  );
}
