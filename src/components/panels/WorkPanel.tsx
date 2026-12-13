"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";

export function WorkPanel() {
  return (
    <div className="space-y-7">
      <p className="font-editorial text-[16px] m-0" style={{ color: "var(--ink-2)" }}>
        Production payment switching, gateway, and onboarding infrastructure engineered across Nigeria&apos;s inter-bank rails.
      </p>

      <div className="divide-y" style={{ borderColor: "var(--rule)" }}>
        {PORTFOLIO_DATA.selectedSystems.map((item) => (
          <article
            key={item.id}
            className="py-5 first:pt-2"
            style={{ borderColor: "var(--rule)" }}
          >
            <div className="flex items-baseline justify-between gap-3 mb-1.5">
              <span className="kicker">
                {item.id} · {item.org}
              </span>
              <span className="kicker">{item.period}</span>
            </div>

            <h3
              className="font-display text-[22px] leading-[1.18] m-0 mb-2"
              style={{ color: "var(--ink)" }}
            >
              {item.title}
            </h3>

            <p
              className="font-editorial text-[15.5px] leading-[1.55] m-0 mb-3"
              style={{ color: "var(--ink-2)" }}
            >
              {item.summary}
            </p>

            <p
              className="font-ui text-[12.5px] leading-[1.45] m-0 mb-3 py-2 px-3 border"
              style={{
                backgroundColor: "var(--paper-2)",
                borderColor: "var(--rule)",
                color: "var(--ink)",
              }}
            >
              <strong style={{ color: "var(--accent)", fontWeight: 600 }}>Impact: </strong>
              {item.impact}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {item.stack.map((tech) => (
                <span
                  key={tech}
                  className="font-ui text-[10.5px] tracking-[0.06em] px-2 py-0.5 border"
                  style={{
                    borderColor: "var(--rule)",
                    color: "var(--ink-2)",
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
