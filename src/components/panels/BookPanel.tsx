"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";

export function BookPanel() {
  const buildMailto = (fullDay: string, time: string) => {
    const subject = `Call request — ${fullDay} at ${time} WAT`;
    const body = `Hi Emmanuel,\n\nI'd like to schedule a quick call on ${fullDay} at ${time} WAT (UTC+1).\n\nTopic:\n`;
    return `mailto:${PORTFOLIO_DATA.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="space-y-6">
      <p className="font-editorial text-[16px] m-0" style={{ color: "var(--ink-2)" }}>
        Pick a weekday slot in West Africa Time (WAT / UTC+1) to open a prefilled email draft. Good for engineering roles, payment systems consulting, or architecture chats.
      </p>

      <div className="divide-y border-y" style={{ borderColor: "var(--rule)" }}>
        {PORTFOLIO_DATA.bookingSlots.map((row) => (
          <div
            key={row.day}
            className="py-3.5 flex items-center justify-between gap-4"
            style={{ borderColor: "var(--rule)" }}
          >
            <span
              className="font-display text-[18px] w-14 shrink-0"
              style={{ color: "var(--ink)" }}
            >
              {row.day}
            </span>
            <div className="flex flex-wrap gap-2 justify-end">
              {row.slots.map((slot) => (
                <a
                  key={slot}
                  href={buildMailto(row.fullDay, slot)}
                  className="font-ui text-[12px] tabular-nums px-3 py-1.5 border transition-colors hover:bg-[var(--accent-fill)] hover:text-[var(--on-accent)] hover:border-[var(--accent-fill)]"
                  style={{
                    borderColor: "var(--rule-strong)",
                    color: "var(--ink)",
                  }}
                >
                  {slot}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="pt-1">
        <a
          href={`mailto:${PORTFOLIO_DATA.email}?subject=${encodeURIComponent("Suggesting a call time")}`}
          className="font-ui text-[11.5px] tracking-[0.12em] uppercase underline underline-offset-4"
          style={{ color: "var(--accent)" }}
        >
          Suggest another time by email
        </a>
      </div>
    </div>
  );
}
