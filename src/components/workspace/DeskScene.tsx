"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Plus } from "lucide-react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { PanelId } from "@/data/portfolio";
import { Theme } from "@/components/ThemeProvider";
import { loadRoom } from "@/lib/desk/loadRoom";
import {
  HotspotConfig,
  HotspotId,
  RoomHandles,
  ROOM_DEPTH,
} from "@/lib/desk/buildRoom";

export interface DeskSceneHandle {
  focus: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetFit: () => void;
}

interface DeskSceneProps {
  theme: Theme;
  lampOn: boolean;
  curtainsOpen: boolean;
  focusedId: HotspotId | null;
  activePanel: PanelId | null;
  onReady: (success: boolean) => void;
  onToggleCurtains: () => void;
  onSelectHotspot: (hotspot: ProjectedHotspot) => void;
  onFocusSettled: (id: HotspotId) => void;
}

type ProjectedHotspot = Pick<HotspotConfig, "id" | "label" | "objectName">;

const HOME_YAW = 0.12;
const HOME_PITCH = -0.16;
const MIN_PITCH = -0.58;
const VERTICAL_FOV = 60;
const MIN_ZOOM = 1;
const MAX_ZOOM = 1.85;
const YAW_LIMIT = Math.PI / 2;

function moveZoom(view: { targetZoom: number }, delta: number) {
  view.targetZoom = THREE.MathUtils.clamp(view.targetZoom + delta, MIN_ZOOM, MAX_ZOOM);
}

function turnView(view: { yaw: number; pitch: number }, dx: number, dy: number) {
  view.yaw = THREE.MathUtils.clamp(view.yaw - dx * 0.0032, -YAW_LIMIT, YAW_LIMIT);
  view.pitch = THREE.MathUtils.clamp(view.pitch + dy * 0.0032, MIN_PITCH, 0.08);
}

/** Frame-rate independent smoothing factor for exponential approach. */
function damp(rate: number, dt: number) {
  return 1 - Math.exp(-rate * dt);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** A scalar that eases from its current value to a new target over a fixed time. */
interface ScalarTween {
  value: number;
  from: number;
  to: number;
  start: number;
}

function driveTween(tween: ScalarTween, target: number, now: number, duration: number, instant: boolean) {
  if (target !== tween.to) {
    tween.from = tween.value;
    tween.to = target;
    tween.start = now;
  }
  if (tween.value === tween.to) return false;
  const t = instant ? 1 : Math.min(1, (now - tween.start) / duration);
  tween.value = t >= 1 ? tween.to : THREE.MathUtils.lerp(tween.from, tween.to, easeInOutCubic(t));
  return true;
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
  function DeskScene({ theme, lampOn, curtainsOpen, focusedId, activePanel, onReady, onToggleCurtains, onSelectHotspot, onFocusSettled }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [renderFailed, setRenderFailed] = useState(false);
    const [hotspots2D, setHotspots2D] = useState<ProjectedHotspot[]>([]);
    const hotspotElRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    // Mutable refs read inside the rAF loop without recreating the WebGL scene
    const themeRef = useRef<Theme>(theme);
    const lampRef = useRef<boolean>(lampOn);
    const curtainRef = useRef(curtainsOpen);
    const activePanelRef = useRef<PanelId | null>(activePanel);
    const roomRef = useRef<RoomHandles | null>(null);
    const viewRef = useRef({
      yaw: HOME_YAW,
      pitch: HOME_PITCH,
      targetZoom: 1,
      focus: null as HotspotConfig | null,
    });

    useEffect(() => {
      themeRef.current = theme;
    }, [theme]);

    useEffect(() => {
      lampRef.current = lampOn;
    }, [lampOn]);

    useEffect(() => {
      curtainRef.current = curtainsOpen;
    }, [curtainsOpen]);

    useEffect(() => {
      activePanelRef.current = activePanel;
    }, [activePanel]);

    useLayoutEffect(() => {
      viewRef.current.focus = roomRef.current?.hotspots.find((hotspot) => hotspot.id === focusedId) ?? null;
    }, [focusedId]);

    useImperativeHandle(ref, () => ({
      focus: () => containerRef.current?.focus({ preventScroll: true }),
      zoomIn: () => moveZoom(viewRef.current, 0.18),
      zoomOut: () => moveZoom(viewRef.current, -0.18),
      resetFit: () => {
        Object.assign(viewRef.current, { yaw: HOME_YAW, pitch: HOME_PITCH, targetZoom: 1, focus: null });
      },
    }));

    const mountScene = useCallback((container: HTMLDivElement, room: RoomHandles) => {
      const scene = new THREE.Scene();
      const lightBg = new THREE.Color(0xc8dbe4);
      const darkBg = new THREE.Color(0x192135);
      scene.background = (themeRef.current === "dark" ? darkBg : lightBg).clone();

      const camera = new THREE.PerspectiveCamera(
        VERTICAL_FOV,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        50
      );

      const entryZ = ROOM_DEPTH / 2 - 0.30;
      const roomViewPosition = new THREE.Vector3(-0.04, 1.58, entryZ);
      const homeRotation = new THREE.Euler(HOME_PITCH, HOME_YAW, 0, "YXZ");
      camera.position.copy(roomViewPosition);
      camera.quaternion.setFromEuler(homeRotation);
      const fitViewport = (width: number, height: number) => {
        camera.aspect = width / height;
        // Preserve enough of both sides of the room on a portrait screen.
        const horizontalFit = Math.atan(Math.tan(THREE.MathUtils.degToRad(72 / 2)) / camera.aspect);
        camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * horizontalFit), VERTICAL_FOV, 101);
        camera.updateProjectionMatrix();
      };
      fitViewport(container.clientWidth, Math.max(container.clientHeight, 1));

      let renderer: THREE.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      } catch {
        room.disposables.forEach(resource => resource.dispose());
        setRenderFailed(true);
        onReady(false);
        return;
      }
      const maxRenderPixels = 6_500_000;
      const resizeRenderer = (width: number, height: number) => {
        const pixelBudget = Math.sqrt(maxRenderPixels / Math.max(1, width * height));
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5, Math.max(1, pixelBudget)));
        renderer.setSize(width, height);
      };
      resizeRenderer(container.clientWidth, container.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      container.appendChild(renderer.domElement);

      roomRef.current = room;
      scene.add(room.root);
      const textureAnisotropy = Math.min(12, renderer.capabilities.getMaxAnisotropy());
      for (const resource of room.disposables) {
        if (resource instanceof THREE.Texture) resource.anisotropy = textureAnisotropy;
      }

      // Broad reflected light gives the monitor stand and laptop edges readable highlights.
      const studio = new RoomEnvironment();
      const reflectionGenerator = new THREE.PMREMGenerator(renderer);
      const reflection = reflectionGenerator.fromScene(studio, 0.06, 0.1, 100, { size: 128 });
      studio.dispose();
      reflectionGenerator.dispose();
      scene.environment = reflection.texture;
      scene.environmentIntensity = 0.26;

      // Initialize hotspot overlay metadata
      setHotspots2D(
        room.hotspots.map((h: HotspotConfig) => ({
          id: h.id,
          label: h.label,
          objectName: h.objectName,
        }))
      );

      // Lighting rig
      const hemiLight = new THREE.HemisphereLight(0xfffbf2, 0x998e82, 0.76);
      scene.add(hemiLight);

      const roomKey = new THREE.DirectionalLight(0xfff6e9, 0.92);
      roomKey.position.set(1.45, 3.65, 2.8);
      roomKey.target.position.set(-0.70, 0.55, -1.3);
      roomKey.castShadow = true;
      const shadowSize = renderer.capabilities.maxTextureSize >= 3072 && window.innerWidth >= 900 ? 3072 : 2048;
      roomKey.shadow.mapSize.set(shadowSize, shadowSize);
      roomKey.shadow.radius = 3;
      roomKey.shadow.normalBias = 0.017;
      roomKey.shadow.autoUpdate = false;
      roomKey.shadow.needsUpdate = true;
      roomKey.shadow.camera.near = 1;
      roomKey.shadow.camera.far = 18;
      const d = 3.8;
      roomKey.shadow.camera.left = -d;
      roomKey.shadow.camera.right = d;
      roomKey.shadow.camera.top = d;
      roomKey.shadow.camera.bottom = -d;
      roomKey.shadow.bias = -0.0005;
      scene.add(roomKey, roomKey.target);

      const fillLight = new THREE.DirectionalLight(0xd9e3f0, 0.35);
      fillLight.position.set(-4, 3, 2);
      scene.add(fillLight);

      // Only the procedural fallback needs screen-space contact shadows.
      let composer: EffectComposer | null = null;
      let aoPass: GTAOPass | null = null;
      if (!room.bakedOcclusion && window.matchMedia("(pointer: fine)").matches) {
        const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
        composer = new EffectComposer(renderer, target);
        composer.addPass(new RenderPass(scene, camera));
        const ao = new GTAOPass(scene, camera, container.clientWidth, container.clientHeight);
        ao.output = GTAOPass.OUTPUT.Default;
        ao.blendIntensity = 0.85;
        ao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: 16 });
        ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
        composer.addPass(ao);
        aoPass = ao;
        composer.addPass(new OutputPass());
        composer.setPixelRatio(renderer.getPixelRatio());
        composer.setSize(container.clientWidth, Math.max(container.clientHeight, 1));
      }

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

      // A tap selects visible geometry. Movement past the drag threshold pans instead.
      const hitObjects = new Map(room.hotspots.map((hotspot) => [hotspot.object, hotspot]));
      const raycaster = new THREE.Raycaster();
      const cursor = new THREE.Vector2();
      const dom = renderer.domElement;
      let gesture: { id: number; startX: number; startY: number; x: number; y: number; dragged: boolean } | null = null;
      let pinchDist = 0;
      const hitAt = (event: PointerEvent) => {
        const rect = dom.getBoundingClientRect();
        cursor.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(cursor, camera);
        let hit: THREE.Object3D | null = raycaster.intersectObject(room.root, true)[0]?.object ?? null;
        while (hit) {
          if (room.curtainPanels.includes(hit)) return "curtains";
          const hotspot = hitObjects.get(hit);
          if (hotspot) return hotspot;
          hit = hit.parent;
        }
      };

      const onPointerDown = (event: PointerEvent) => {
        if (!event.isPrimary || event.button !== 0 || viewRef.current.focus) return;
        gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, dragged: false };
        dom.setPointerCapture(event.pointerId);
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!gesture && event.pointerType === "mouse") {
          dom.style.cursor = !viewRef.current.focus && hitAt(event) ? "pointer" : "";
        }
        if (!gesture || gesture.id !== event.pointerId) return;
        if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < 6 && !gesture.dragged) return;
        gesture.dragged = true;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        // Grab the scene with the pointer. Arrow keys still turn the camera.
        turnView(viewRef.current, -dx, dy);
        gesture.x = event.clientX;
        gesture.y = event.clientY;
      };
      const onPointerUp = (event: PointerEvent) => {
        if (gesture?.id !== event.pointerId) return;
        const dragged = gesture.dragged || Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) >= 6;
        gesture = null;
        if (dragged) return;
        const hotspot = hitAt(event);
        if (hotspot === "curtains") onToggleCurtains();
        else if (hotspot) onSelectHotspot(hotspot);
      };
      const cancelPointer = () => { gesture = null; };
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const onWheel = (event: WheelEvent) => {
        if (event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        if (viewRef.current.focus) return;
        const scale = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? 450 : 1;
        const horizontal = event.shiftKey && event.deltaX === 0 ? event.deltaY : event.deltaX;
        if (event.shiftKey || Math.abs(horizontal) > Math.abs(event.deltaY)) {
          turnView(viewRef.current, THREE.MathUtils.clamp(horizontal * scale, -180, 180), 0);
        } else {
          moveZoom(viewRef.current, -event.deltaY * scale * 0.0015);
        }
      };
      const onTouchMove = (event: TouchEvent) => {
        if (event.touches.length !== 2 || viewRef.current.focus) return;
        const [first, second] = Array.from(event.touches);
        const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
        if (pinchDist) moveZoom(viewRef.current, (distance - pinchDist) * 0.0045);
        pinchDist = distance;
        gesture = null;
      };
      const onTouchEnd = () => { pinchDist = 0; };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.target !== container || viewRef.current.focus) return;
        const offsets: Record<string, [number, number]> = {
          ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, 30], ArrowDown: [0, -30],
        };
        const offset = offsets[event.key];
        if (!offset) return;
        event.preventDefault();
        turnView(viewRef.current, ...offset);
      };
      dom.addEventListener("pointerdown", onPointerDown);
      dom.addEventListener("pointermove", onPointerMove);
      dom.addEventListener("pointerup", onPointerUp);
      dom.addEventListener("lostpointercapture", cancelPointer);
      container.addEventListener("wheel", onWheel, { passive: false });
      dom.addEventListener("touchmove", onTouchMove, { passive: true });
      dom.addEventListener("touchend", onTouchEnd);
      dom.addEventListener("touchcancel", onTouchEnd);
      container.addEventListener("keydown", onKeyDown);

      let hasRendered = false;
      const onResize = () => {
        if (!container) return;
        const w = container.clientWidth;
        const h = Math.max(container.clientHeight, 1);
        fitViewport(w, h);
        resizeRenderer(w, h);
        if (composer) {
          composer.setPixelRatio(renderer.getPixelRatio());
          composer.setSize(w, h);
        }
      };
      window.addEventListener("resize", onResize);

      // Animation loop (pauses when tab is hidden)
      let rafId = 0;
      const projVec = new THREE.Vector3();
      const cameraRotation = new THREE.Quaternion();
      const lookAtMatrix = new THREE.Matrix4();
      const fromPosition = new THREE.Vector3();
      const fromRotation = new THREE.Quaternion();
      let fromZoom = camera.zoom;
      let lastFocus: HotspotConfig | null = null;
      let flightStart: number | null = null;
      let flightDuration = 0;
      let lastFrame = performance.now();
      const windowDayColor = new THREE.Color(0xf0f6fd);
      const windowNightColor = new THREE.Color(0x2c3548);
      const keyDayColor = new THREE.Color(0xfff6e9);
      const keyNightColor = new THREE.Color(0x9fb3d9);
      const drawerBaseZ = room.topDrawerGroup.position.z;
      const curtain: ScalarTween = { value: curtainRef.current ? 1 : 0, from: 0, to: curtainRef.current ? 1 : 0, start: 0 };
      const drawer: ScalarTween = { value: 0, from: 0, to: 0, start: 0 };
      for (const panel of room.curtainPanels) panel.scale.x = 1 - curtain.value * 0.79;
      room.lampSpotlight.shadow.autoUpdate = false;
      room.lampSpotlight.shadow.needsUpdate = true;

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastFrame) / 1000);
        lastFrame = now;
        if (document.hidden) return;

        const isDark = themeRef.current === "dark";
        const isLampOn = lampRef.current;
        const view = viewRef.current;
        const instant = !hasRendered || reducedMotion.matches;

        if (view.focus) {
          lookAtMatrix.lookAt(view.focus.cameraPos, view.focus.cameraTarget, camera.up);
          cameraRotation.setFromRotationMatrix(lookAtMatrix);
        } else {
          const portraitPitch = camera.aspect < 0.78 ? -0.23 : 0;
          homeRotation.set(view.pitch + portraitPitch, view.yaw, 0, "YXZ");
          cameraRotation.setFromEuler(homeRotation);
          // Move toward the middle of the room at either end of the 180° arc.
          const towardDesk = Math.cos(view.yaw);
          roomViewPosition.set(-0.08 + 0.35 * Math.sin(view.yaw), 1.58, THREE.MathUtils.lerp(0.59, entryZ, towardDesk));
        }
        const targetPos = view.focus?.cameraPos ?? roomViewPosition;
        const closeUpZoom = view.focus?.zoom ?? 1.46;
        const targetZoom = view.focus ? closeUpZoom * (camera.aspect < 0.78 ? 1.14 : 1) : view.targetZoom;

        // Start from the rendered pose so Escape can reverse a move partway through.
        if (view.focus !== lastFocus) {
          lastFocus = view.focus;
          flightStart = now;
          // Longer trips need more time. Reversing a partial move uses the remaining distance.
          const travel = camera.position.distanceTo(targetPos);
          const turn = camera.quaternion.angleTo(cameraRotation);
          flightDuration = THREE.MathUtils.clamp(720 * Math.sqrt(travel) + 180 * turn, 250, 1400);
          fromPosition.copy(camera.position);
          fromRotation.copy(camera.quaternion);
          fromZoom = camera.zoom;
        }
        const progress = instant || flightStart === null
          ? 1
          : THREE.MathUtils.smoothstep(now - flightStart, 0, flightDuration);
        if (progress < 1) {
          camera.position.lerpVectors(fromPosition, targetPos, progress);
          camera.quaternion.slerpQuaternions(fromRotation, cameraRotation, progress);
        } else {
          camera.position.copy(targetPos);
          camera.quaternion.copy(cameraRotation);
        }
        // Wheel, pinch and toolbar zoom share a short ease outside object transitions.
        let zoom = targetZoom;
        if (progress < 1) {
          zoom = THREE.MathUtils.lerp(fromZoom, targetZoom, progress);
        } else if (!instant && flightStart === null && Math.abs(camera.zoom - targetZoom) > 0.001) {
          zoom = THREE.MathUtils.lerp(camera.zoom, targetZoom, damp(14, dt));
        }
        if (camera.zoom !== zoom) {
          camera.zoom = zoom;
          camera.updateProjectionMatrix();
        }

        // Day/Night: the sun gives way to cool moonlight and the room leans on the lamp.
        const light = instant ? 1 : damp(16, dt);
        (scene.background as THREE.Color).lerp(isDark ? darkBg : lightBg, light);
        hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, isDark ? 0.13 : 0.84, light);
        roomKey.intensity = THREE.MathUtils.lerp(roomKey.intensity, isDark ? 0.14 : 0.94, light);
        roomKey.color.lerp(isDark ? keyNightColor : keyDayColor, light);
        fillLight.intensity = THREE.MathUtils.lerp(fillLight.intensity, isDark ? 0.05 : 0.26, light);
        scene.environmentIntensity = THREE.MathUtils.lerp(scene.environmentIntensity, isDark ? 0.05 : 0.26, light);
        room.windowGlowMaterial.color.lerp(isDark ? windowNightColor : windowDayColor, light);

        // Curtains draw at a steady, eased pace instead of snapping toward the end.
        if (driveTween(curtain, curtainRef.current ? 1 : 0, now, 850, instant)) {
          for (const panel of room.curtainPanels) {
            panel.scale.x = 1 - curtain.value * 0.79;
          }
          roomKey.shadow.needsUpdate = true;
          room.lampSpotlight.shadow.needsUpdate = true;
        }
        room.windowLight.intensity = THREE.MathUtils.lerp(
          room.windowLight.intensity, (isDark ? 0.3 : 5) * (0.025 + 0.975 * curtain.value), instant ? 1 : damp(16, dt)
        );

        // Desk lamp: a quick warm-up rather than a slow fade.
        const lampStep = instant ? 1 : damp(14, dt);
        room.lampSpotlight.intensity = THREE.MathUtils.lerp(room.lampSpotlight.intensity, isLampOn ? (isDark ? 3.6 : 1.55) : 0, lampStep);
        room.lampPointLight.intensity = THREE.MathUtils.lerp(room.lampPointLight.intensity, isLampOn ? (isDark ? 0.4 : 0.16) : 0, lampStep);
        room.lampBulbMaterial.emissiveIntensity = THREE.MathUtils.lerp(room.lampBulbMaterial.emissiveIntensity, isLampOn ? 2.4 : 0, lampStep);

        // Pull the top drawer out while the résumé is in view.
        const drawerOpen = view.focus?.id === "resume" || activePanelRef.current === "resume";
        if (driveTween(drawer, drawerOpen ? 0.16 : 0, now, 550, instant)) {
          room.topDrawerGroup.position.z = drawerBaseZ + drawer.value;
          roomKey.shadow.needsUpdate = true;
          room.lampSpotlight.shadow.needsUpdate = true;
        }

        if (composer) composer.render(dt);
        else renderer.render(scene, camera);
        if (flightStart !== null && progress === 1) {
          flightStart = null;
          if (view.focus) onFocusSettled(view.focus.id);
        }
        if (!hasRendered) {
          hasRendered = true;
          onReady(true);
        }

        // Project 3D hotspot anchors directly onto DOM buttons (zero React re-renders per frame)
        const width = container.clientWidth;
        const height = container.clientHeight;
        const placed: { x: number; y: number }[] = [];
        for (const h of room.hotspots) {
          const el = hotspotElRefs.current[h.id];
          if (!el) continue;
          projVec.copy(h.anchor).project(camera);
          const x = (projVec.x * 0.5 + 0.5) * width;
          const y = (-projVec.y * 0.5 + 0.5) * height;
          const visible = !view.focus && flightStart === null && projVec.z > -1 && projVec.z < 1
            && x >= 24 && x <= width - 24 && y >= 64 && y <= height - 114
            && !placed.some(p => Math.abs(p.x - x) < 44 && Math.abs(p.y - y) < 44);
          el.hidden = !visible;
          if (!visible) continue;
          placed.push({ x, y });
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = "1";
          el.style.pointerEvents = "auto";
          const shift = THREE.MathUtils.clamp(x, 96, width - 96) - x;
          el.style.setProperty("--shift", `${shift}px`);
        }
      };

      animate();

      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearInterval(clockInterval);
        dom.removeEventListener("pointerdown", onPointerDown);
        dom.removeEventListener("pointermove", onPointerMove);
        dom.removeEventListener("pointerup", onPointerUp);
        dom.removeEventListener("lostpointercapture", cancelPointer);
        container.removeEventListener("wheel", onWheel);
        dom.removeEventListener("touchmove", onTouchMove);
        dom.removeEventListener("touchend", onTouchEnd);
        dom.removeEventListener("touchcancel", onTouchEnd);
        container.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("resize", onResize);

        for (const dItem of room.disposables) {
          dItem.dispose();
        }
        roomKey.shadow.dispose();
        room.lampSpotlight.shadow.dispose();
        reflection.dispose();
        aoPass?.dispose();
        composer?.renderTarget1.dispose();
        composer?.renderTarget2.dispose();
        composer?.dispose();
        renderer.dispose();
        if (dom.parentElement === container) {
          container.removeChild(dom);
        }
      };
    }, [onReady, onToggleCurtains, onSelectHotspot, onFocusSettled]);

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;
      const controller = new AbortController();
      let unmount: (() => void) | undefined;
      void loadRoom(controller.signal).then(room => {
        if (!room) return;
        if (controller.signal.aborted) {
          room.disposables.forEach(resource => resource.dispose());
          return;
        }
        unmount = mountScene(container, room);
      });
      return () => {
        controller.abort();
        unmount?.();
        roomRef.current = null;
      };
    }, [mountScene]);

    return (
      <div
        ref={containerRef}
        className="scene"
        tabIndex={renderFailed ? -1 : 0}
        role="group"
        aria-label="Interactive 3D room. Use the arrow keys to look around. Select the curtains or use the curtain button to open or close them."
      >
        {renderFailed && (
          <p role="status">This browser couldn’t display the 3D room. Use the navigation to explore my work or return home.</p>
        )}
        <div className="markers">
          {hotspots2D.map(h => (
            <button
              key={h.id}
              ref={el => { hotspotElRefs.current[h.id] = el; }}
              type="button"
              aria-label={`${h.objectName}, ${h.label}`}
              onClick={() => onSelectHotspot(h)}
              className="marker"
            >
              <i><Plus size={16} /></i>
              <span>{h.label === "Look closer" ? h.objectName : h.label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }
);
