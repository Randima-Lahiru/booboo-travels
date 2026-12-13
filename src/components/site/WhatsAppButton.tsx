"use client";

import { useState } from "react";
import { whatsappLink } from "@/lib/format";

type Props = {
  number: string;
  businessName: string;
  status: string;
  greeting: string;
  buttonLabel: string;
  /** Text pre-filled in the WhatsApp chat. */
  message: string;
};

/** Floating WhatsApp button with a small greeting card. */
export function WhatsAppButton({ number, businessName, status, greeting, buttonLabel, message }: Props) {
  const [open, setOpen] = useState(false);
  const href = whatsappLink(number, message);

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Chat on WhatsApp"
          className="fixed right-5 bottom-24 z-40 w-[min(320px,calc(100%-40px))] bg-porcelain text-copy shadow-2xl"
          style={{ marginRight: "env(safe-area-inset-right, 0px)" }}
        >
          <div className="flex flex-col gap-0.5 bg-whatsapp px-4.5 py-4 text-white">
            <strong className="font-medium">{businessName}</strong>
            {status && <span className="text-[13px] opacity-90">{status}</span>}
          </div>
          <div className="flex flex-col gap-3.5 p-4.5 text-[15px]">
            {greeting && <p className="border border-line bg-card px-3.5 py-3">{greeting}</p>}
            {href ? (
              <a href={href} target="_blank" rel="noopener" className="btn btn-solid w-full">
                {buttonLabel}
              </a>
            ) : (
              <p className="text-[13px] text-mute">WhatsApp number not set yet. Add it in Admin → Site settings.</p>
            )}
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Chat with ${businessName} on WhatsApp`}
        className="fixed right-5 bottom-5 z-40 flex size-15 items-center justify-center rounded-full bg-whatsapp text-white shadow-xl hover:brightness-90"
        style={{ marginRight: "env(safe-area-inset-right, 0px)", marginBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z" />
          <path d="M9 8.5c0 3.5 2.6 6.5 6.5 6.5l1-1.6-2-1-1 1c-1.2-.5-2.4-1.7-2.9-2.9l1-1-1-2z" />
        </svg>
      </button>
    </>
  );
}
