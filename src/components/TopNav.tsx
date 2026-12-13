"use client";

import { useTheme } from "./ThemeProvider";

interface TopNavProps {
  contentsOpen: boolean;
  onToggleContents: () => void;
  onOpenResume: () => void;
  email: string;
}

export function TopNav({
  contentsOpen,
  onToggleContents,
  onOpenResume,
  email,
}: TopNavProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-[60px] flex items-center justify-between px-5 md:px-8 border-b"
      style={{
        backgroundColor: "var(--paper)",
        borderColor: "var(--rule)",
      }}
    >
      {/* Left: Contents button */}
      <button
        type="button"
        onClick={onToggleContents}
        aria-expanded={contentsOpen}
        aria-controls="contents-overlay"
        className="font-ui text-[12px] tracking-[0.12em] uppercase inline-flex items-center gap-2.5 py-2 cursor-pointer transition-colors"
        style={{ color: "var(--ink)" }}
      >
        <svg
          width="18"
          height="14"
          viewBox="0 0 18 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
          aria-hidden="true"
        >
          {contentsOpen ? (
            <>
              <line x1="3" y1="2" x2="15" y2="12" />
              <line x1="15" y1="2" x2="3" y2="12" />
            </>
          ) : (
            <>
              <line x1="1" y1="4.5" x2="17" y2="4.5" />
              <line x1="1" y1="9.5" x2="13" y2="9.5" />
            </>
          )}
        </svg>
        <span>{contentsOpen ? "Close" : "Contents"}</span>
      </button>

      {/* Right: Utility links */}
      <nav aria-label="Primary utilities" className="flex items-center gap-5 md:gap-7">
        <button
          type="button"
          onClick={onOpenResume}
          className="rolling-link font-ui text-[12px] tracking-[0.06em] h-[16px] cursor-pointer"
          style={{ color: "var(--ink)" }}
        >
          <span className="rolling-link-inner">
            <span className="h-[16px] leading-[16px]">Résumé</span>
            <span className="h-[16px] leading-[16px]" style={{ color: "var(--accent)" }}>
              Résumé
            </span>
          </span>
        </button>

        <a
          href={`mailto:${email}?subject=${encodeURIComponent("Hello Emmanuel")}`}
          className="hidden sm:inline-flex items-center font-ui text-[11px] tracking-[0.12em] uppercase px-3 py-1.5 border transition-colors"
          style={{
            borderColor: "var(--rule-strong)",
            color: "var(--ink)",
          }}
        >
          Write in
        </a>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "light" ? "Switch to night mode" : "Switch to daylight mode"}
          title={theme === "light" ? "Evening room" : "Daylight room"}
          className="inline-flex items-center gap-2 font-ui text-[11px] tracking-[0.12em] uppercase py-1.5 cursor-pointer"
          style={{ color: "var(--ink-2)" }}
        >
          <span
            className="w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-colors"
            style={{
              borderColor: "var(--rule-strong)",
              backgroundColor: theme === "dark" ? "var(--ink)" : "transparent",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: theme === "dark" ? "var(--paper)" : "var(--ink)",
              }}
            />
          </span>
          <span className="hidden md:inline">
            {theme === "light" ? "Day" : "Night"}
          </span>
        </button>
      </nav>
    </header>
  );
}
