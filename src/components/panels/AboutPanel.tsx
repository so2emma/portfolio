"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";

export function AboutPanel() {
  return (
    <div className="space-y-7">
      <p
        className="font-editorial text-[17.5px] leading-[1.6] m-0 drop-cap"
        style={{ color: "var(--ink)" }}
      >
        {PORTFOLIO_DATA.about.lead}
      </p>

      <div className="space-y-4">
        {PORTFOLIO_DATA.about.paragraphs.map((text, idx) => (
          <p
            key={idx}
            className="font-editorial text-[15.5px] leading-[1.6] m-0"
            style={{ color: "var(--ink-2)" }}
          >
            {text}
          </p>
        ))}
      </div>

      <section className="pt-2">
        <div className="editorial-rule pb-2 mb-4">
          <h3 className="kicker m-0" style={{ color: "var(--ink)" }}>
            Core Stack &amp; Domain
          </h3>
        </div>

        <div className="divide-y" style={{ borderColor: "var(--rule)" }}>
          {PORTFOLIO_DATA.about.skillGroups.map((group) => (
            <div
              key={group.label}
              className="py-3.5 flex flex-col gap-1.5"
              style={{ borderColor: "var(--rule)" }}
            >
              <span className="kicker">{group.label}</span>
              <p
                className="font-editorial text-[15px] leading-[1.5] m-0"
                style={{ color: "var(--ink)" }}
              >
                {group.items.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div
        className="pt-4 border-t flex items-center justify-between"
        style={{ borderColor: "var(--rule)" }}
      >
        <span className="kicker">Based in</span>
        <span className="font-editorial text-[15px]" style={{ color: "var(--ink)" }}>
          {PORTFOLIO_DATA.location} (WAT · UTC+1)
        </span>
      </div>
    </div>
  );
}
