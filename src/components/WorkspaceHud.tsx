import { LampDesk, Blinds, Minus, Plus, Scan } from "lucide-react";
import type { DeskSceneHandle } from "./workspace/DeskScene";

interface WorkspaceHudProps {
  scene: React.RefObject<DeskSceneHandle | null>;
  lampOn: boolean;
  curtainsOpen: boolean;
  toggleCurtains: () => void;
  toggleLamp: () => void;
}

export function WorkspaceHud({ scene, lampOn, curtainsOpen, toggleLamp, toggleCurtains }: WorkspaceHudProps) {
  return (
    <div className="controls" role="group" aria-label="Room controls">
      <button aria-label="Curtains open" title={curtainsOpen ? "Close curtains" : "Open curtains"} aria-pressed={curtainsOpen} onClick={toggleCurtains}><Blinds /></button>
      <button aria-label="Lamp on" title={lampOn ? "Turn lamp off" : "Turn lamp on"} aria-pressed={lampOn} onClick={toggleLamp}><LampDesk /></button>
      <button aria-label="Zoom out" title="Zoom out" onClick={() => scene.current?.zoomOut()}><Minus /></button>
      <button aria-label="Reset view" title="Reset view" onClick={() => scene.current?.resetFit()}><Scan /></button>
      <button aria-label="Zoom in" title="Zoom in" onClick={() => scene.current?.zoomIn()}><Plus /></button>
    </div>
  );
}
