"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";

export function RecordPanel() {
  return (
    <div className="space-y-6">
      <p className="font-editorial text-[16px] m-0" style={{ color: "var(--ink-2)" }}>
        Measured outcomes from payment switching, sandbox automation, and merchant tooling work.
      </p>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 border-t border-l"
        style={{ borderColor: "var(--rule)" }}
      >
        {PORTFOLIO_DATA.trackRecord.map((item) => (
          <div
            key={item.label}
            className="p-5 border-r border-b flex flex-col justify-between"
            style={{
              borderColor: "var(--rule)",
              backgroundColor: "var(--paper-2)",
            }}
          >
            <div>
              <p
                className="font-display text-[32px] leading-[1.05] m-0 mb-1.5"
                style={{ color: "var(--accent)" }}
              >
                {item.metric}
              </p>
              <p className="kicker m-0 mb-3" style={{ color: "var(--ink)" }}>
                {item.label}
              </p>
            </div>
            <p
              className="font-editorial text-[14.5px] leading-[1.5] m-0"
              style={{ color: "var(--ink-2)" }}
            >
              {item.context}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
