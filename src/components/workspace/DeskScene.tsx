"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { PanelId } from "@/data/portfolio";
import { Theme } from "@/components/ThemeProvider";
import {
  buildWorkspaceRoom,
  HotspotConfig,
  HotspotId,
  RoomHandles,
} from "@/lib/desk/buildRoom";

export interface DeskSceneHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  resetFit: () => void;
}

interface DeskSceneProps {
  theme: Theme;
  lampOn: boolean;
  activePanel: PanelId | null;
  onSelectHotspot: (id: HotspotId) => void;
}

interface ProjectedHotspot {
  id: HotspotId;
  label: string;
  objectName: string;
  x: number;
  y: number;
  visible: boolean;
}

function getLagosHourMinute() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? 12);
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return { hour, minute };
}

export const DeskScene = forwardRef<DeskSceneHandle, DeskSceneProps>(
  function DeskScene({ theme, lampOn, activePanel, onSelectHotspot }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [hoveredId, setHoveredId] = useState<HotspotId | null>(null);
    const [hotspots2D, setHotspots2D] = useState<ProjectedHotspot[]>([]);
    const hotspotElRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    // Mutable refs read inside the rAF loop without recreating the WebGL scene
    const themeRef = useRef<Theme>(theme);
    const lampRef = useRef<boolean>(lampOn);
    const activePanelRef = useRef<PanelId | null>(activePanel);
    const roomRef = useRef<RoomHandles | null>(null);

    // Spherical orbit camera state
    const orbitRef = useRef({
      theta: 0.72,
      phi: 1.04,
      radius: 6.4,
      targetTheta: 0.72,
      targetPhi: 1.04,
      targetRadius: 6.4,
      defaultRadius: 6.4,
      defaultTarget: new THREE.Vector3(-0.08, 1.12, -0.35),
      currentTarget: new THREE.Vector3(-0.08, 1.12, -0.35),
      focusMode: false,
      focusPos: new THREE.Vector3(),
      focusTarget: new THREE.Vector3(),
    });

    useEffect(() => {
      themeRef.current = theme;
    }, [theme]);

    useEffect(() => {
      lampRef.current = lampOn;
    }, [lampOn]);

    useEffect(() => {
      activePanelRef.current = activePanel;
      const room = roomRef.current;
      const orbit = orbitRef.current;
      if (!room) return;

      if (activePanel) {
        const match = room.hotspots.find((h) => h.id === activePanel);
        if (match) {
          orbit.focusMode = true;
          orbit.focusPos.copy(match.cameraPos);
          orbit.focusTarget.copy(match.cameraTarget);
          return;
        }
      }
      orbit.focusMode = false;
    }, [activePanel]);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        const o = orbitRef.current;
        o.focusMode = false;
        o.targetRadius = Math.max(3.6, o.targetRadius - 0.85);
      },
      zoomOut: () => {
        const o = orbitRef.current;
        o.focusMode = false;
        o.targetRadius = Math.min(9.6, o.targetRadius + 0.85);
      },
      resetFit: () => {
        const o = orbitRef.current;
        o.focusMode = false;
        o.targetTheta = 0.72;
        o.targetPhi = 1.04;
        o.targetRadius = o.defaultRadius;
      },
    }));

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const scene = new THREE.Scene();
      const lightBg = new THREE.Color(0xf3efe7);
      const darkBg = new THREE.Color(0x11100e);
      scene.background = (themeRef.current === "dark" ? darkBg : lightBg).clone();

      const camera = new THREE.PerspectiveCamera(
        34,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        50
      );

      // Adjust default zoom on portrait/mobile viewports
      const updateDefaultRadius = () => {
        const aspect = container.clientWidth / Math.max(container.clientHeight, 1);
        const r = aspect < 0.78 ? 8.4 : aspect < 1.05 ? 7.2 : 6.2;
        orbitRef.current.defaultRadius = r;
        if (!orbitRef.current.focusMode) {
          orbitRef.current.targetRadius = r;
        }
      };
      updateDefaultRadius();
      orbitRef.current.radius = orbitRef.current.defaultRadius;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      container.appendChild(renderer.domElement);

      // Build Emmanuel's adapted 3D workspace
      const room = buildWorkspaceRoom();
      roomRef.current = room;
      scene.add(room.root);

      // Initialize hotspot overlay metadata
      setHotspots2D(
        room.hotspots.map((h: HotspotConfig) => ({
          id: h.id,
          label: h.label,
          objectName: h.objectName,
          x: -200,
          y: -200,
          visible: false,
        }))
      );

      // Lighting rig
      const hemiLight = new THREE.HemisphereLight(0xfff8ec, 0x8e8372, 0.95);
      scene.add(hemiLight);

      const sunLight = new THREE.DirectionalLight(0xfff3de, 1.55);
      sunLight.position.set(4.5, 6.2, 3.8);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(2048, 2048);
      sunLight.shadow.camera.near = 1;
      sunLight.shadow.camera.far = 18;
      const d = 3.8;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      scene.add(sunLight);

      const fillLight = new THREE.DirectionalLight(0xd9e3f0, 0.35);
      fillLight.position.set(-4, 3, 2);
      scene.add(fillLight);

      // Sync Lagos analog wall clock
      const syncClock = () => {
        const { hour, minute } = getLagosHourMinute();
        const minAngle = (minute / 60) * Math.PI * 2;
        const hourAngle = (((hour % 12) + minute / 60) / 12) * Math.PI * 2;
        room.clockMinuteHand.rotation.z = -minAngle;
        room.clockHourHand.rotation.z = -hourAngle;
      };
      syncClock();
      const clockInterval = window.setInterval(syncClock, 15_000);

      // Pointer drag orbit & wheel zoom
      let dragging = false;
      let lastX = 0;
      let lastY = 0;
      let pinchDist = 0;

      const onPointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
        orbitRef.current.focusMode = false;
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        const o = orbitRef.current;
        // Clamped so user never clips behind the cutaway walls
        o.targetTheta = THREE.MathUtils.clamp(o.targetTheta - dx * 0.0055, 0.22, 1.32);
        o.targetPhi = THREE.MathUtils.clamp(o.targetPhi - dy * 0.0045, 0.62, 1.32);
      };

      const onPointerUp = () => {
        dragging = false;
      };

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const o = orbitRef.current;
        o.focusMode = false;
        o.targetRadius = THREE.MathUtils.clamp(
          o.targetRadius + e.deltaY * 0.0035,
          3.6,
          9.6
        );
      };

      const onTouchMove = (e: TouchEvent) => {
        if (e.touches.length === 2) {
          const dx = e.touches[0].clientX - e.touches[1].clientX;
          const dy = e.touches[0].clientY - e.touches[1].clientY;
          const dist = Math.hypot(dx, dy);
          if (pinchDist > 0) {
            const delta = pinchDist - dist;
            orbitRef.current.focusMode = false;
            orbitRef.current.targetRadius = THREE.MathUtils.clamp(
              orbitRef.current.targetRadius + delta * 0.012,
              3.6,
              9.6
            );
          }
          pinchDist = dist;
        }
      };

      const onTouchEnd = () => {
        pinchDist = 0;
      };

      const dom = renderer.domElement;
      dom.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);
      dom.addEventListener("wheel", onWheel, { passive: false });
      dom.addEventListener("touchmove", onTouchMove, { passive: true });
      dom.addEventListener("touchend", onTouchEnd);

      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth;
        const h = Math.max(container.clientHeight, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        updateDefaultRadius();
      };
      window.addEventListener("resize", onResize);

      // Animation loop (pauses when tab is hidden)
      let rafId = 0;
      const projVec = new THREE.Vector3();
      const targetPosVec = new THREE.Vector3();
      const windowDayColor = new THREE.Color(0xf7f1e3);
      const windowNightColor = new THREE.Color(0x161b2a);
      const drawerBaseZ = room.topDrawerGroup.position.z;

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        if (document.hidden) return;

        const isDark = themeRef.current === "dark";
        const isLampOn = lampRef.current;
        const o = orbitRef.current;

        // Smooth camera positioning
        if (o.focusMode) {
          camera.position.lerp(o.focusPos, 0.075);
          o.currentTarget.lerp(o.focusTarget, 0.085);
          camera.lookAt(o.currentTarget);
        } else {
          o.theta = THREE.MathUtils.lerp(o.theta, o.targetTheta, 0.08);
          o.phi = THREE.MathUtils.lerp(o.phi, o.targetPhi, 0.08);
          o.radius = THREE.MathUtils.lerp(o.radius, o.targetRadius, 0.08);
          o.currentTarget.lerp(o.defaultTarget, 0.08);

          targetPosVec.set(
            o.currentTarget.x + o.radius * Math.sin(o.phi) * Math.sin(o.theta),
            o.currentTarget.y + o.radius * Math.cos(o.phi),
            o.currentTarget.z + o.radius * Math.sin(o.phi) * Math.cos(o.theta)
          );
          camera.position.lerp(targetPosVec, 0.14);
          camera.lookAt(o.currentTarget);
        }

        // Smooth Day/Night lighting & background transition
        const bgTarget = isDark ? darkBg : lightBg;
        (scene.background as THREE.Color).lerp(bgTarget, 0.08);
        hemiLight.intensity = THREE.MathUtils.lerp(
          hemiLight.intensity,
          isDark ? 0.24 : 0.98,
          0.08
        );
        sunLight.intensity = THREE.MathUtils.lerp(
          sunLight.intensity,
          isDark ? 0.22 : 1.55,
          0.08
        );
        fillLight.intensity = THREE.MathUtils.lerp(
          fillLight.intensity,
          isDark ? 0.14 : 0.35,
          0.08
        );
        room.windowGlowMaterial.color.lerp(
          isDark ? windowNightColor : windowDayColor,
          0.08
        );

        // Desk lamp spotlight & bulb glow
        room.lampSpotlight.intensity = THREE.MathUtils.lerp(
          room.lampSpotlight.intensity,
          isLampOn ? (isDark ? 10.5 : 4.2) : 0,
          0.12
        );
        room.lampPointLight.intensity = THREE.MathUtils.lerp(
          room.lampPointLight.intensity,
          isLampOn ? (isDark ? 1.8 : 0.7) : 0,
          0.12
        );
        room.lampBulbMaterial.emissiveIntensity = THREE.MathUtils.lerp(
          room.lampBulbMaterial.emissiveIntensity,
          isLampOn ? 2.4 : 0,
          0.12
        );

        // Gently pull top drawer open when Résumé panel is active
        const drawerTargetZ =
          activePanelRef.current === "resume" ? drawerBaseZ + 0.16 : drawerBaseZ;
        room.topDrawerGroup.position.z = THREE.MathUtils.lerp(
          room.topDrawerGroup.position.z,
          drawerTargetZ,
          0.1
        );

        renderer.render(scene, camera);

        // Project 3D hotspot anchors directly onto DOM buttons (zero React re-renders per frame)
        const width = container.clientWidth;
        const height = container.clientHeight;
        for (const h of room.hotspots) {
          const el = hotspotElRefs.current[h.id];
          if (!el) continue;
          projVec.copy(h.anchor).project(camera);
          const inFront = projVec.z < 1;
          const x = (projVec.x * 0.5 + 0.5) * width;
          const y = (-projVec.y * 0.5 + 0.5) * height;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = inFront ? "1" : "0";
          el.style.pointerEvents = inFront ? "auto" : "none";
        }
      };

      animate();

      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearInterval(clockInterval);
        dom.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        dom.removeEventListener("wheel", onWheel);
        dom.removeEventListener("touchmove", onTouchMove);
        dom.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("resize", onResize);

        for (const dItem of room.disposables) {
          dItem.dispose();
        }
        renderer.dispose();
        if (dom.parentElement === container) {
          container.removeChild(dom);
        }
      };
    }, []);

    return (
      <div
        ref={containerRef}
        className="fixed inset-0 w-full h-full cursor-grab active:cursor-grabbing select-none"
        aria-label="Interactive 3D desk workspace"
      >
        {/* 3D-to-2D Projected Hotspot Layer */}
        <div className="fixed inset-0 pointer-events-none z-20 overflow-hidden">
          {hotspots2D.map((h) => {
            const isHovered = hoveredId === h.id;
            const isActive = activePanel === h.id || (h.id === "lamp" && lampOn);
            return (
              <button
                key={h.id}
                ref={(el) => {
                  hotspotElRefs.current[h.id] = el;
                }}
                type="button"
                aria-label={`${h.objectName} — ${h.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(h.id);
                }}
                onMouseEnter={() => setHoveredId(h.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(h.id)}
                onBlur={() => setHoveredId(null)}
                style={{ opacity: 0 }}
                className="absolute top-0 left-0 w-7 h-7 flex items-center justify-center cursor-pointer group border-0 bg-transparent p-0"
              >
                {/* Outer crisp editorial ring */}
                <span
                  className="w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center transition-transform duration-200 group-hover:scale-125 group-focus-visible:scale-125"
                  style={{
                    backgroundColor: isActive ? "var(--accent-fill)" : "var(--paper)",
                    borderColor: "var(--accent)",
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: isActive ? "var(--on-accent)" : "var(--accent)",
                    }}
                  />
                </span>

                {/* Editorial Peek Pill on hover/focus */}
                <span
                  className={`pointer-events-none absolute left-1/2 bottom-full mb-2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 border font-ui text-[10.5px] tracking-[0.1em] uppercase transition-all duration-200 ${
                    isHovered
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-1"
                  }`}
                  style={{
                    backgroundColor: "var(--paper)",
                    borderColor: "var(--rule-strong)",
                    color: "var(--ink)",
                  }}
                >
                  <span style={{ color: "var(--muted)" }}>{h.objectName} · </span>
                  {h.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);
