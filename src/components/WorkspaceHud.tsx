"use client";

interface WorkspaceHudProps {
  name: string;
  role: string;
  lampOn: boolean;
  curtainsOpen: boolean;
  onCurtainChange: (open: boolean) => void;
  onToggleLamp: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
}

export function WorkspaceHud({
  name,
  role,
  lampOn,
  curtainsOpen,
  onCurtainChange,
  onToggleLamp,
  onZoomIn,
  onZoomOut,
  onZoomFit,
}: WorkspaceHudProps) {
  return (
    <>
      {/* Bottom-Left Desk Intro */}
      <div className="fixed bottom-16 left-0 right-0 z-30 pointer-events-none px-5 pt-3 pb-2 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[410px] md:bottom-7 md:left-8 md:max-w-[445px]"
        style={{ backgroundColor: "var(--paper)", borderTop: "1px solid var(--rule)" }}>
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
          Drag to look · click an object · scroll to zoom
        </p>
        <p className="kicker m-0 sm:hidden">
          Drag to look · tap an object · pinch to zoom
        </p>
      </div>

      {/* Bottom-Right Camera & Lamp Controls */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-end gap-1.5 px-3 sm:gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-auto sm:bg-transparent! sm:p-0 md:bottom-7 md:right-8"
        style={{ backgroundColor: "var(--paper)" }}>
        <div className="relative inline-flex items-center border border-[var(--rule-strong)] bg-[var(--paper)]" role="group" aria-label="Window curtains">
          <span aria-hidden="true" className="absolute inset-x-0 -top-3 bg-[var(--paper)] text-center font-ui text-[9px] leading-3 uppercase tracking-wider text-[var(--ink)]">
            Curtains
          </span>
          {[true, false].map((open) => (
            <button
              key={String(open)}
              type="button"
              aria-label={open ? "Open curtains" : "Close curtains"}
              aria-pressed={curtainsOpen === open}
              className="h-9 px-2.5 font-ui text-[10px] tracking-wide uppercase cursor-pointer border-[var(--rule)] last:border-l"
              style={{
                backgroundColor: curtainsOpen === open ? "var(--accent-fill)" : "var(--paper)",
                color: curtainsOpen === open ? "var(--on-accent)" : "var(--ink)",
              }}
              onClick={() => onCurtainChange(open)}
            >
              {open ? "Open" : "Close"}
            </button>
          ))}
        </div>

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
