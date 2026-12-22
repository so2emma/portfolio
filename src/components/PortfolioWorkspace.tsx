"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PanelId } from "@/data/portfolio";
import { useTheme } from "./ThemeProvider";
import { Navigation, sections, TopNav } from "./TopNav";
import { WorkspaceHud } from "./WorkspaceHud";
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
import type { HotspotConfig } from "@/lib/desk/buildRoom";

const DeskScene = dynamic(
  () => import("./workspace/DeskScene").then(m => m.DeskScene),
  { ssr: false }
);

const panels = {
  work: WorkPanel, built: BuiltPanel, resume: ResumePanel, record: RecordPanel,
  about: AboutPanel, book: BookPanel, contact: ContactPanel,
} satisfies Record<PanelId, React.ComponentType>;

type Panel = PanelId | "menu";
type Page = Panel | "home" | "room";
type ObjectInfo = Pick<HotspotConfig, "id" | "objectName">;

function isPanel(id: string): id is PanelId {
  return Object.hasOwn(panels, id);
}

function currentPage(): Page {
  const id = location.hash.slice(1);
  return isPanel(id) || id === "room" || id === "menu" ? id : "home";
}

export function PortfolioWorkspace() {
  const { theme } = useTheme();
  const [page, setPage] = useState<Page>("home");
  const [room, setRoom] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);
  const [lampOn, setLampOn] = useState(false);
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [object, setObject] = useState<ObjectInfo | null>(null);
  const sound = useRef<HTMLAudioElement>(null);
  const scene = useRef<DeskSceneHandle>(null);
  const back = useRef<HTMLButtonElement>(null);
  const panel = page === "room" || page === "home" ? null : page;
  const Content = panel && panel !== "menu" ? panels[panel] : null;

  useEffect(() => {
    const sync = () => {
      const next = currentPage();
      setPage(next);
      if (next === "home" || next === "room") {
        setObject(null);
        setRoom(next === "room");
        if (next === "home") setReady(null);
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => setLampOn(theme === "dark"), [theme]);

  useEffect(() => {
    if (!room || panel || !ready) return;
    if (object) back.current?.focus();
    else scene.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && object) setObject(null);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [room, panel, object, ready]);

  useEffect(() => {
    const label = panel === "menu" ? "Menu" : panel ? sections[panel] : room ? "3D room" : null;
    document.title = label ? `${label} | Emmanuel Oso` : "Emmanuel Oso | Backend software engineer";
  }, [panel, room]);

  const select = useCallback((item: ObjectInfo) => {
    setObject(item);
    if (sound.current) {
      sound.current.currentTime = 0;
      void sound.current.play().catch(() => {});
    }
  }, []);

  const openFocusedPanel = useCallback((id: ObjectInfo["id"]) => {
    // A navigation link may have taken the visitor elsewhere during the glide.
    if (currentPage() === "room" && isPanel(id)) location.hash = id;
  }, []);

  const close = () => {
    // A deep link may be the first entry in the visitor’s history.
    const base = room ? "room" : "home";
    history.replaceState(history.state, "", "#" + base);
    setPage(base);
    setObject(null);
  };
  const toggleCurtains = useCallback(() => setCurtainsOpen(open => !open), []);
  const toggleLamp = () => setLampOn(on => !on);

  return (
    <div id="home" className={room ? "room" : "page"}>
      <TopNav active={page} room={room} />
      {room ? (
        <main className="stage">
          <h1 className="sr-only">Emmanuel’s 3D room</h1>
          <audio ref={sound} src="/room-focus.wav" preload="auto" />
          {ready === null && <p role="status">Loading the 3D room…</p>}
          <DeskScene ref={scene} theme={theme} lampOn={lampOn} curtainsOpen={curtainsOpen}
            focusedId={object?.id ?? null} activePanel={panel === "menu" ? null : panel}
            onReady={setReady} onToggleCurtains={toggleCurtains}
            onSelectHotspot={select} onFocusSettled={openFocusedPanel} />
          {ready && !object && (
            <>
              <p className="hint">Drag to look around. Click the curtains to {curtainsOpen ? "close" : "open"} them.</p>
              <WorkspaceHud scene={scene} lampOn={lampOn} curtainsOpen={curtainsOpen}
                toggleCurtains={toggleCurtains} toggleLamp={toggleLamp} />
            </>
          )}
          {object && !panel && (
            <div className="controls">
              <button ref={back} onClick={() => setObject(null)}>Back to room</button>
              {object.id === "lamp" && <button onClick={toggleLamp}>Turn lamp {lampOn ? "off" : "on"}</button>}
            </div>
          )}
        </main>
      ) : <RoomEntrance />}
      {panel && (
        <WorkspacePanel key={panel} title={panel === "menu" ? "Menu" : panel === "work" ? "Selected work" : sections[panel]} onClose={close}>
          {Content ? <Content /> : <Navigation active={room ? "room" : "home"} full />}
        </WorkspacePanel>
      )}
    </div>
  );
}
