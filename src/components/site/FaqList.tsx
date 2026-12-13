import type { Faq } from "@/lib/types";

/** Accordion built on <details>, so it works without JavaScript. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="border-b border-rule">
      {faqs.map((f, i) => (
        <details key={f.id ?? f.question} open={i === 0} className="group border-t border-rule">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-xl text-heading md:text-2xl [&::-webkit-details-marker]:hidden">
            <span>{f.question}</span>
            <span aria-hidden="true" className="font-sans text-2xl font-light group-open:hidden">
              +
            </span>
            <span aria-hidden="true" className="hidden font-sans text-2xl font-light group-open:inline">
              −
            </span>
          </summary>
          <p className="max-w-[64ch] pr-12 pb-7 font-light whitespace-pre-line text-body">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}
