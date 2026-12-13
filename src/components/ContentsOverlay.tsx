"use client";

import { useEffect } from "react";
import { IssueMeta, PanelId } from "@/data/portfolio";

interface ContentsItem {
  num: string;
  title: string;
  objectLabel: string;
  panelId: PanelId | "home";
}

const CONTENTS_ITEMS: ContentsItem[] = [
  { num: "01", title: "The Desk", objectLabel: "Full Room View", panelId: "home" },
  { num: "02", title: "Selected Systems", objectLabel: "MacBook", panelId: "work" },
  { num: "03", title: "Open Source & Tooling", objectLabel: "Dell Monitor", panelId: "built" },
  { num: "04", title: "Résumé & Experience", objectLabel: "Top Drawer", panelId: "resume" },
  { num: "05", title: "Track Record", objectLabel: "Sticky Notes", panelId: "record" },
  { num: "06", title: "About", objectLabel: "Framed Poster", panelId: "about" },
  { num: "07", title: "Book a Call", objectLabel: "Wall Calendar", panelId: "book" },
  { num: "08", title: "Say Hello", objectLabel: "Phone", panelId: "contact" },
];

interface ContentsOverlayProps {
  open: boolean;
  issueMeta: IssueMeta;
  onClose: () => void;
  onSelect: (panelId: PanelId | "home") => void;
}

export function ContentsOverlay({
  open,
  issueMeta,
  onClose,
  onSelect,
}: ContentsOverlayProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      id="contents-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Table of contents"
      className="fixed inset-0 top-[60px] z-40 overflow-y-auto panel-scroll"
      style={{ backgroundColor: "var(--paper)" }}
    >
      <div className="max-w-[820px] mx-auto px-6 md:px-10 py-10 md:py-14">
        <div className="editorial-rule pb-5 mb-6 flex items-baseline justify-between gap-4">
          <div>
            <p className="kicker m-0 mb-2">
              {issueMeta.volume} · {issueMeta.title}
            </p>
            <h2
              className="font-display text-[32px] md:text-[42px] leading-[1.05] m-0"
              style={{ color: "var(--ink)" }}
            >
              Table of <em>Contents</em>
            </h2>
          </div>
          <span className="kicker hidden sm:inline">{issueMeta.date}</span>
        </div>

        <ol className="list-none p-0 m-0 divide-y" style={{ borderColor: "var(--rule)" }}>
          {CONTENTS_ITEMS.map((item) => (
            <li key={item.num} style={{ borderColor: "var(--rule)" }}>
              <button
                type="button"
                onClick={() => {
                  onSelect(item.panelId);
                  onClose();
                }}
                className="w-full text-left py-4 md:py-5 flex items-baseline justify-between gap-4 group cursor-pointer transition-colors"
              >
                <div className="flex items-baseline gap-4 md:gap-7">
                  <span className="kicker w-6 shrink-0">{item.num}</span>
                  <span
                    className="font-display text-[22px] md:text-[28px] leading-[1.15] transition-colors group-hover:text-[var(--accent)]"
                    style={{ color: "var(--ink)" }}
                  >
                    {item.title}
                  </span>
                </div>
                <span className="kicker shrink-0">{item.objectLabel}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
