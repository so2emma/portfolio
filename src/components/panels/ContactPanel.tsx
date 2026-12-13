"use client";

import { useEffect, useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

function formatLagosTime() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function ContactPanel() {
  const [lagosTime, setLagosTime] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLagosTime(formatLagosTime());
    const id = window.setInterval(() => setLagosTime(formatLagosTime()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback: no-op
    }
  };

  return (
    <div className="space-y-7">
      <p className="font-editorial text-[16px] m-0" style={{ color: "var(--ink-2)" }}>
        Reach out directly for backend &amp; payments engineering roles, systems architecture, or collaboration.
      </p>

      <div className="divide-y border-y" style={{ borderColor: "var(--rule)" }}>
        {PORTFOLIO_DATA.socials.map((item) => (
          <div
            key={item.label}
            className="py-4 flex items-center justify-between gap-4"
            style={{ borderColor: "var(--rule)" }}
          >
            <div className="min-w-0">
              <span className="kicker block mb-0.5">{item.label}</span>
              <a
                href={item.href}
                target={item.type === "email" ? undefined : "_blank"}
                rel={item.type === "email" ? undefined : "noopener noreferrer"}
                className="font-editorial text-[16px] underline-offset-4 hover:underline break-all"
                style={{ color: "var(--ink)" }}
              >
                {item.display}
              </a>
            </div>

            {item.type === "email" ? (
              <button
                type="button"
                onClick={copyEmail}
                className="font-ui text-[11px] tracking-[0.12em] uppercase px-3 py-1.5 border shrink-0 cursor-pointer transition-colors"
                style={{
                  borderColor: "var(--rule-strong)",
                  color: copied ? "var(--on-accent)" : "var(--ink)",
                  backgroundColor: copied ? "var(--accent-fill)" : "transparent",
                }}
              >
                {copied ? "Copied" : "Copy"}
              </button>
            ) : (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-ui text-[11px] tracking-[0.12em] uppercase shrink-0"
                style={{ color: "var(--accent)" }}
              >
                Open
              </a>
            )}
          </div>
        ))}
      </div>

      <div
        className="p-4 border"
        style={{
          backgroundColor: "var(--paper-2)",
          borderColor: "var(--rule)",
        }}
      >
        <span className="kicker block mb-1">Local Time</span>
        <p className="font-editorial text-[15.5px] m-0" style={{ color: "var(--ink)" }}>
          {lagosTime
            ? `It's ${lagosTime} in Lagos right now (WAT · UTC+1).`
            : "Lagos, Nigeria (WAT · UTC+1)."}
        </p>
      </div>
    </div>
  );
}
