"use client";

import { useEffect, useRef, useState } from "react";
import { usePresence } from "@/lib/usePresence";

interface WorkspacePanelProps {
  open: boolean;
  objectCloseUp?: boolean;
  kicker: string;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function WorkspacePanel({
  open,
  objectCloseUp = false,
  kicker,
  title,
  onClose,
  children,
}: WorkspacePanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const { mounted, closing } = usePresence(open, 280);
  // Hold the last content on screen while the drawer slides away.
  const [shown, setShown] = useState({ kicker, title, children });
  if (open && (shown.kicker !== kicker || shown.title !== title || shown.children !== children)) {
    setShown({ kicker, title, children });
  }
  const view = open ? { kicker, title, children } : shown;
  useEffect(() => {
    if (open) closeRef.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`workspace-panel fixed inset-0 z-50 flex justify-end items-end md:items-stretch${closing ? " is-closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={view.title}
      inert={closing}
    >
      {/* Backdrop scrim */}
      <button
        type="button"
        aria-label="Close panel"
        onClick={onClose}
        className="workspace-panel__scrim fixed inset-0 cursor-default border-0 p-0"
        style={{ backgroundColor: "rgba(17, 16, 14, 0.36)" }}
      />

      {/* Panel body: right drawer on desktop, bottom sheet on mobile */}
      <aside
        className={`workspace-panel__sheet relative z-10 w-full md:w-[500px] lg:w-[540px] ${objectCloseUp ? "max-h-[53dvh]" : "max-h-[86dvh]"} md:max-h-none md:h-dvh flex flex-col border-t md:border-t-0 md:border-l rounded-t-[14px] md:rounded-none`}
        style={{
          backgroundColor: "var(--paper)",
          borderColor: "var(--rule-strong)",
          color: "var(--ink)",
        }}
      >
        {/* Mobile drag handle indicator */}
        <div className="md:hidden flex justify-center pt-2.5 pb-1">
          <span
            className="w-10 h-1 rounded-full"
            style={{ backgroundColor: "var(--rule-strong)", opacity: 0.3 }}
          />
        </div>

        {/* Sticky panel header */}
        <div
          className="px-6 md:px-8 pt-4 md:pt-7 pb-5 border-b flex items-start justify-between gap-4 shrink-0"
          style={{ borderColor: "var(--rule)" }}
        >
          <div>
            <p className="kicker m-0 mb-1.5">{view.kicker}</p>
            <h2
              className="font-display text-[28px] md:text-[34px] leading-[1.06] m-0"
              style={{ color: "var(--ink)" }}
            >
              {view.title}
            </h2>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="font-ui text-[11px] tracking-[0.14em] uppercase px-3 py-1.5 border cursor-pointer shrink-0 transition-colors"
            style={{
              borderColor: "var(--rule-strong)",
              color: "var(--ink)",
              backgroundColor: "var(--paper)",
            }}
          >
            Close
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto panel-scroll px-6 md:px-8 py-6">
          {view.children}
        </div>
      </aside>
    </div>
  );
}
