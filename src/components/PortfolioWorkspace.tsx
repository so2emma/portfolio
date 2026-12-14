"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { PanelId, PORTFOLIO_DATA } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";
import { TopNav } from "./TopNav";
import { WorkspaceHud } from "./WorkspaceHud";
import { ContentsOverlay } from "./ContentsOverlay";
import { WorkspacePanel } from "./WorkspacePanel";
import { RoomEntrance } from "./workspace/RoomEntrance";
import { WorkPanel } from "./panels/WorkPanel";
import { BuiltPanel } from "./panels/BuiltPanel";
import { ResumePanel } from "./panels/ResumePanel";
import { RecordPanel } from "./panels/RecordPanel";
import { AboutPanel } from "./panels/AboutPanel";
import { BookPanel } from "./panels/BookPanel";
import { ContactPanel } from "./panels/ContactPanel";
import type { DeskSceneHandle } from "./workspace/DeskScene";
import type { HotspotConfig, HotspotId } from "@/lib/desk/buildRoom";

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

function isPanelId(id: HotspotId | undefined): id is PanelId {
  return id !== undefined && Object.hasOwn(PANEL_META, id);
}

export function PortfolioWorkspace() {
  const { theme } = useTheme();
  const [requestedEntry, setRequestedEntry] = useState(false);
  const [roomReady, setRoomReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId | null>(null);
  const [settledObject, setSettledObject] = useState<HotspotId | null>(null);
  const [lampOn, setLampOn] = useState(false);
  const [curtainsOpen, setCurtainsOpen] = useState(true);
  const [focusedObject, setFocusedObject] = useState<Pick<HotspotConfig, "id" | "objectName"> | null>(null);
  const soundRef = useRef<HTMLAudioElement>(null);
  const focusActionsRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<DeskSceneHandle>(null);

  const handleRoomReady = useCallback(() => setRoomReady(true), []);
  useEffect(() => {
    if (entered) sceneRef.current?.focus();
  }, [entered]);

  // Automatically illuminate the desk lamp when entering Night mode
  useEffect(() => {
    setLampOn(theme === "dark");
  }, [theme]);

  const handleSelectHotspot = useCallback((object: Pick<HotspotConfig, "id" | "objectName">) => {
    setContentsOpen(false);
    setActivePanel(null);
    setSettledObject(null);
    setFocusedObject(object);
    const sound = soundRef.current;
    if (sound) {
      sound.currentTime = 0;
      void sound.play().catch(() => {});
    }
  }, []);

  const leaveFocus = useCallback(() => {
    setSettledObject(null);
    setFocusedObject(null);
    window.requestAnimationFrame(() => sceneRef.current?.focus());
  }, []);

  const focusedId = focusedObject?.id;
  const objectPanel = isPanelId(focusedId) && settledObject === focusedId ? focusedId : null;
  const displayedPanel = activePanel ?? objectPanel;
  const activeMeta = displayedPanel ? PANEL_META[displayedPanel] : null;
  const closePanel = useCallback(() => {
    setActivePanel(null);
    if (objectPanel) leaveFocus();
  }, [objectPanel, leaveFocus]);

  useEffect(() => {
    if (!focusedObject || displayedPanel || contentsOpen) return;
    focusActionsRef.current?.focus({ preventScroll: true });
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leaveFocus();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [focusedObject, displayedPanel, contentsOpen, leaveFocus]);

  const handleSelectContents = useCallback((id: PanelId | "home") => {
    setFocusedObject(null);
    if (id === "home") {
      setActivePanel(null);
      sceneRef.current?.resetFit();
      return;
    }
    setActivePanel(id);
  }, []);

  return (
    <main className="relative w-full h-dvh overflow-hidden">
      <audio ref={soundRef} src="/room-focus.wav" preload="auto" />
      <div inert={!entered}>
        <div inert={Boolean(displayedPanel)}>
          <TopNav
            contentsOpen={contentsOpen}
            onToggleContents={() => {
              setFocusedObject(null);
              setActivePanel(null);
              setContentsOpen((prev) => !prev);
            }}
            onOpenResume={() => {
              setContentsOpen(false);
              setFocusedObject(null);
              setActivePanel("resume");
            }}
            email={PORTFOLIO_DATA.email}
          />

          <DeskScene
            ref={sceneRef}
            theme={theme}
            lampOn={lampOn}
            curtainsOpen={curtainsOpen}
            focusedId={focusedObject?.id ?? null}
            activePanel={displayedPanel}
            entryRequested={requestedEntry}
            onReady={handleRoomReady}
            onSelectHotspot={handleSelectHotspot}
            onFocusSettled={setSettledObject}
          />

          {focusedObject ? (
            <div
              hidden={Boolean(displayedPanel)}
              ref={focusActionsRef}
              tabIndex={-1}
              className="closeup-card fixed inset-x-3 bottom-3 z-30 mx-auto w-fit max-w-[calc(100%-1.5rem)] border border-[var(--rule-strong)] bg-[var(--paper)] px-3 py-3 text-[var(--ink)] shadow-lg sm:bottom-6 sm:px-5"
              aria-label={`${focusedObject.objectName} close-up`}
            >
              <h2 className="font-display text-center text-xl leading-tight mb-2">{focusedObject.objectName}</h2>
              <div className="flex flex-wrap justify-center gap-2 font-ui text-xs">
                <button type="button" className="border border-[var(--rule-strong)] px-3 py-1.5 cursor-pointer" onClick={leaveFocus}>
                  Back to room
                </button>
                {focusedId === "lamp" && (
                  <button type="button" aria-pressed={lampOn} className="bg-[var(--accent-fill)] text-[var(--on-accent)] px-3 py-1.5 cursor-pointer" onClick={() => setLampOn((on) => !on)}>
                    Turn lamp {lampOn ? "off" : "on"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <WorkspaceHud
              name={PORTFOLIO_DATA.name}
              role={PORTFOLIO_DATA.role}
              lampOn={lampOn}
              curtainsOpen={curtainsOpen}
              onCurtainChange={setCurtainsOpen}
              onToggleLamp={() => setLampOn((prev) => !prev)}
              onZoomIn={() => sceneRef.current?.zoomIn()}
              onZoomOut={() => sceneRef.current?.zoomOut()}
              onZoomFit={() => {
                setActivePanel(null);
                sceneRef.current?.resetFit();
              }}
            />
          )}

          {/* Full-Screen Magazine Contents Overlay */}
          <ContentsOverlay
            open={contentsOpen}
            onClose={() => setContentsOpen(false)}
            onSelect={handleSelectContents}
          />
        </div>

        {/* Slide-Over Section Drawers */}
        <WorkspacePanel
          open={Boolean(displayedPanel)}
          objectCloseUp={Boolean(objectPanel)}
          kicker={activeMeta?.kicker ?? ""}
          title={activeMeta?.title ?? ""}
          onClose={closePanel}
        >
          {displayedPanel === "work" && <WorkPanel />}
          {displayedPanel === "built" && <BuiltPanel />}
          {displayedPanel === "resume" && <ResumePanel />}
          {displayedPanel === "record" && <RecordPanel />}
          {displayedPanel === "about" && <AboutPanel />}
          {displayedPanel === "book" && <BookPanel />}
          {displayedPanel === "contact" && <ContactPanel />}
        </WorkspacePanel>
      </div>
      {!entered && (
        <RoomEntrance
          opening={requestedEntry && roomReady}
          waiting={requestedEntry && !roomReady}
          onEnter={() => setRequestedEntry(true)}
          onOpened={() => setEntered(true)}
        />
      )}
    </main>
  );
}
