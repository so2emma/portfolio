import { ArrowLeft, Menu, Moon, Sun } from "lucide-react";
import { PanelId } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";

export const sections = {
  work: "Work",
  built: "Open source",
  about: "About",
  resume: "Résumé",
  contact: "Contact",
  record: "Results",
  book: "Request a call",
} satisfies Record<PanelId, string>;

export function Navigation({ active, full = false }: { active: string; full?: boolean }) {
  return (
    <nav aria-label="Portfolio" className={full ? "index" : "links"}>
      {Object.entries(sections).map(([id, label]) =>
        (full || (id !== "record" && id !== "book")) && (
          <a key={id} href={`#${id}`} aria-current={active === id ? "page" : undefined}>{label}</a>
        )
      )}
    </nav>
  );
}

export function TopNav({ active, room }: { active: string; room: boolean }) {
  const { toggleTheme, theme } = useTheme();
  const mode = theme === "light" ? "Switch to dark mode" : "Switch to light mode";
  return (
    <header className="masthead">
      <a className="home" href="#home" aria-label="Emmanuel Oso, home" aria-current={active === "home" ? "page" : undefined}>
        {room ? <><ArrowLeft /> Home</> : (
          <svg width="67" height="48" viewBox="0 0 78 54" aria-hidden="true" fill="currentColor">
            <path fillRule="evenodd" d="M1 34C8 32 30 20 29 14C28 10 14 23 14 33C14 44 32 32 42 21L44 23C36 34 10 54 7 36L2 37ZM9 31C12 19 27 4 33 11C41 20 12 33 9 34Z"/>
            <path d="M51 16C44 15 33 30 34 38C36 52 60 35 60 19C60 7 46 12 47 21C48 30 63 27 73 19L72 16C62 23 52 24 52 19C52 16 56 15 56 19C56 28 43 41 41 37C39 33 47 21 51 19Z"/>
            <circle cx="66" cy="36" r="4.1"/>
          </svg>
        )}
      </a>
      <Navigation active={active} />
      <button className="theme" title={mode} aria-label={mode} onClick={toggleTheme}>
        <Moon className="moon" /><Sun className="sun" />
      </button>
      <a href="#menu" className="menu" aria-label="Open navigation"><Menu /></a>
    </header>
  );
}
