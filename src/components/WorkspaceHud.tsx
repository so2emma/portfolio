"use client";

import { IssueMeta } from "@/data/portfolio";

interface WorkspaceHudProps {
  issueMeta: IssueMeta;
  name: string;
  role: string;
  lampOn: boolean;
  onToggleLamp: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
}

export function WorkspaceHud({
  issueMeta,
  name,
  role,
  lampOn,
  onToggleLamp,
  onZoomIn,
  onZoomOut,
  onZoomFit,
}: WorkspaceHudProps) {
  return (
    <>
      {/* Top Editorial Strip below TopNav */}
      <div
        className="fixed top-[60px] left-0 right-0 z-30 pointer-events-none px-5 md:px-8 py-2.5 flex items-center justify-between border-b"
        style={{
          borderColor: "var(--rule)",
          backgroundColor: "color-mix(in srgb, var(--paper) 88%, transparent)",
        }}
      >
        <span className="kicker">{issueMeta.volume}</span>
        <span className="kicker hidden sm:inline" style={{ color: "var(--ink-2)" }}>
          {issueMeta.title}
        </span>
        <span className="kicker">{issueMeta.date}</span>
      </div>

      {/* Bottom-Left Desk Intro */}
      <div className="fixed bottom-5 left-5 md:bottom-7 md:left-8 z-30 pointer-events-none max-w-[360px] md:max-w-[430px]">
        <h1
          className="font-display text-[30px] sm:text-[38px] md:text-[44px] leading-[1.02] m-0"
          style={{ color: "var(--ink)" }}
        >
          {name}
        </h1>
        <p
          className="font-editorial text-[15px] sm:text-[16.5px] leading-[1.45] mt-1.5 mb-2"
          style={{ color: "var(--ink-2)" }}
        >
          {role}. This is my desk —{" "}
          <em className="italic font-light" style={{ color: "var(--ink)" }}>
            have a look around.
          </em>
        </p>
        <p className="kicker m-0 hidden sm:block">
          Drag to orbit · scroll to zoom · click any object
        </p>
        <p className="kicker m-0 sm:hidden">
          Drag to look · pinch to zoom · tap a marker
        </p>
      </div>

      {/* Bottom-Right Camera & Lamp Controls */}
      <div className="fixed bottom-5 right-5 md:bottom-7 md:right-8 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleLamp}
          aria-pressed={lampOn}
          title={lampOn ? "Turn desk lamp off" : "Turn desk lamp on"}
          className="h-9 px-3 border font-ui text-[11px] tracking-[0.12em] uppercase inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          style={{
            backgroundColor: lampOn ? "var(--accent-fill)" : "var(--paper)",
            borderColor: lampOn ? "var(--accent-fill)" : "var(--rule-strong)",
            color: lampOn ? "var(--on-accent)" : "var(--ink)",
          }}
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 18h6" />
            <path d="M10 22h4" />
            <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
          </svg>
          <span className="hidden sm:inline">{lampOn ? "Lamp on" : "Lamp"}</span>
        </button>

        <div
          className="inline-flex items-center border"
          style={{
            backgroundColor: "var(--paper)",
            borderColor: "var(--rule-strong)",
          }}
          role="group"
          aria-label="Camera zoom controls"
        >
          <button
            type="button"
            onClick={onZoomOut}
            aria-label="Zoom out"
            className="h-9 w-9 inline-flex items-center justify-center font-ui text-[15px] cursor-pointer border-r transition-colors"
            style={{
              borderColor: "var(--rule)",
              color: "var(--ink)",
            }}
          >
            −
          </button>
          <button
            type="button"
            onClick={onZoomFit}
            aria-label="Reset camera view"
            className="h-9 px-3 inline-flex items-center justify-center font-ui text-[11px] tracking-[0.12em] uppercase cursor-pointer border-r transition-colors"
            style={{
              borderColor: "var(--rule)",
              color: "var(--ink)",
            }}
          >
            Fit
          </button>
          <button
            type="button"
            onClick={onZoomIn}
            aria-label="Zoom in"
            className="h-9 w-9 inline-flex items-center justify-center font-ui text-[15px] cursor-pointer transition-colors"
            style={{ color: "var(--ink)" }}
          >
            +
          </button>
        </div>
      </div>
    </>
  );
}
