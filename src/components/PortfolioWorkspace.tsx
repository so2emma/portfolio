"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { PanelId, PORTFOLIO_DATA } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";
import { TopNav } from "./TopNav";
import { WorkspaceHud } from "./WorkspaceHud";
import { ContentsOverlay } from "./ContentsOverlay";
import { WorkspacePanel } from "./WorkspacePanel";
import { WorkPanel } from "./panels/WorkPanel";
import { BuiltPanel } from "./panels/BuiltPanel";
import { ResumePanel } from "./panels/ResumePanel";
import { RecordPanel } from "./panels/RecordPanel";
import { AboutPanel } from "./panels/AboutPanel";
import { BookPanel } from "./panels/BookPanel";
import { ContactPanel } from "./panels/ContactPanel";
import type { DeskSceneHandle } from "./workspace/DeskScene";
import type { HotspotId } from "@/lib/desk/buildRoom";

const DeskScene = dynamic(
  () => import("./workspace/DeskScene").then((m) => m.DeskScene),
  {
    ssr: false,
    loading: () => (
      <div
        className="fixed inset-0 flex items-center justify-center"
        style={{ backgroundColor: "var(--paper)" }}
      >
        <p className="kicker">Setting up the desk…</p>
      </div>
    ),
  }
);

const PANEL_META: Record<PanelId, { kicker: string; title: string }> = {
  work: { kicker: "On the MacBook · 02", title: "Selected Systems" },
  built: { kicker: "On the Dell Monitor · 03", title: "Open Source & Tooling" },
  resume: { kicker: "In the Top Drawer · 04", title: "Résumé & Experience" },
  record: { kicker: "On the Wall · 05", title: "Track Record" },
  about: { kicker: "Framed on the Wall · 06", title: "About" },
  book: { kicker: "On the Calendar · 07", title: "Book a Call" },
  contact: { kicker: "On the Desk · 08", title: "Say Hello" },
};

export function PortfolioWorkspace() {
  const { theme } = useTheme();
  const [contentsOpen, setContentsOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId | null>(null);
  const [lampOn, setLampOn] = useState(false);
  const sceneRef = useRef<DeskSceneHandle>(null);

  // Automatically illuminate the desk lamp when entering Night mode
  useEffect(() => {
    setLampOn(theme === "dark");
  }, [theme]);

  const handleSelectHotspot = useCallback((id: HotspotId) => {
    if (id === "lamp") {
      setLampOn((prev) => !prev);
      return;
    }
    setContentsOpen(false);
    setActivePanel(id);
  }, []);

  const handleSelectContents = useCallback((id: PanelId | "home") => {
    if (id === "home") {
      setActivePanel(null);
      sceneRef.current?.resetFit();
      return;
    }
    setActivePanel(id);
  }, []);

  const activeMeta = activePanel ? PANEL_META[activePanel] : null;

  return (
    <main className="relative w-screen h-dvh overflow-hidden">
      <TopNav
        contentsOpen={contentsOpen}
        onToggleContents={() => {
          setActivePanel(null);
          setContentsOpen((prev) => !prev);
        }}
        onOpenResume={() => {
          setContentsOpen(false);
          setActivePanel("resume");
        }}
        email={PORTFOLIO_DATA.email}
      />

      {/* Full-viewport 3D Isometric Desk Scene */}
      <DeskScene
        ref={sceneRef}
        theme={theme}
        lampOn={lampOn}
        activePanel={activePanel}
        onSelectHotspot={handleSelectHotspot}
      />

      {/* Editorial Strip & Bottom HUD */}
      <WorkspaceHud
        issueMeta={PORTFOLIO_DATA.issueMeta}
        name={PORTFOLIO_DATA.name}
        role={PORTFOLIO_DATA.role}
        lampOn={lampOn}
        onToggleLamp={() => setLampOn((prev) => !prev)}
        onZoomIn={() => sceneRef.current?.zoomIn()}
        onZoomOut={() => sceneRef.current?.zoomOut()}
        onZoomFit={() => {
          setActivePanel(null);
          sceneRef.current?.resetFit();
        }}
      />

      {/* Full-Screen Magazine Contents Overlay */}
      <ContentsOverlay
        open={contentsOpen}
        issueMeta={PORTFOLIO_DATA.issueMeta}
        onClose={() => setContentsOpen(false)}
        onSelect={handleSelectContents}
      />

      {/* Slide-Over Section Drawers */}
      <WorkspacePanel
        open={Boolean(activePanel)}
        kicker={activeMeta?.kicker ?? ""}
        title={activeMeta?.title ?? ""}
        onClose={() => setActivePanel(null)}
      >
        {activePanel === "work" && <WorkPanel />}
        {activePanel === "built" && <BuiltPanel />}
        {activePanel === "resume" && <ResumePanel />}
        {activePanel === "record" && <RecordPanel />}
        {activePanel === "about" && <AboutPanel />}
        {activePanel === "book" && <BookPanel />}
        {activePanel === "contact" && <ContactPanel />}
      </WorkspacePanel>
    </main>
  );
}
