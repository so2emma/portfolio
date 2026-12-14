"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { PanelId } from "@/data/portfolio";
import { Theme } from "@/components/ThemeProvider";
import {
  buildWorkspaceRoom,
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
  entryRequested: boolean;
  onReady: () => void;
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

function moveZoom(view: { targetZoom: number }, delta: number) {
  view.targetZoom = THREE.MathUtils.clamp(view.targetZoom + delta, MIN_ZOOM, MAX_ZOOM);
}

function turnView(view: { yaw: number; pitch: number }, dx: number, dy: number) {
  view.yaw = THREE.MathUtils.euclideanModulo(view.yaw - dx * 0.0048 + Math.PI, Math.PI * 2) - Math.PI;
  view.pitch = THREE.MathUtils.clamp(view.pitch + dy * 0.0048, MIN_PITCH, HOME_PITCH);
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
  function DeskScene({ theme, lampOn, curtainsOpen, focusedId, activePanel, entryRequested, onReady, onSelectHotspot, onFocusSettled }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [renderFailed, setRenderFailed] = useState(false);
    const [hoveredId, setHoveredId] = useState<HotspotId | null>(null);
    const [hotspots2D, setHotspots2D] = useState<ProjectedHotspot[]>([]);
    const hotspotElRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    // Mutable refs read inside the rAF loop without recreating the WebGL scene
    const themeRef = useRef<Theme>(theme);
    const lampRef = useRef<boolean>(lampOn);
    const curtainRef = useRef(curtainsOpen);
    const activePanelRef = useRef<PanelId | null>(activePanel);
    const roomRef = useRef<RoomHandles | null>(null);
    const focusSettledRef = useRef(false);

    const entryRequestedRef = useRef(entryRequested);
    const viewRef = useRef({
      yaw: HOME_YAW,
      pitch: HOME_PITCH,
      targetZoom: 1,
      focus: null as HotspotConfig | null,
    });

    useEffect(() => {
      entryRequestedRef.current = entryRequested;
    }, [entryRequested]);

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

    useEffect(() => {
      focusSettledRef.current = false;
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

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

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
        setRenderFailed(true);
        onReady();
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

      // Build Emmanuel's adapted 3D workspace
      const room = buildWorkspaceRoom();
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
      const hemiLight = new THREE.HemisphereLight(0xf7f5ee, 0x8e8376, 0.76);
      scene.add(hemiLight);

      const roomKey = new THREE.DirectionalLight(0xffedda, 0.92);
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

      // Screen-space ambient occlusion grounds furniture and darkens corners.
      // Skipped on touch-first devices, where the extra passes cost too much battery.
      let composer: EffectComposer | null = null;
      let aoPass: GTAOPass | null = null;
      if (window.matchMedia("(pointer: fine)").matches) {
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
      let gesture: { id: number; startX: number; startY: number; x: number; y: number; t: number; dragged: boolean } | null = null;
      let pinchDist = 0;
      // Pointer velocity in px/s, carried after release so a flick coasts to a stop.
      const spin = { x: 0, y: 0 };

      const onPointerDown = (event: PointerEvent) => {
        if (!event.isPrimary || event.button !== 0 || viewRef.current.focus) return;
        spin.x = spin.y = 0;
        gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY, t: event.timeStamp, dragged: false };
        dom.setPointerCapture(event.pointerId);
      };
      const onPointerMove = (event: PointerEvent) => {
        if (!gesture || gesture.id !== event.pointerId) return;
        if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) < 6 && !gesture.dragged) return;
        gesture.dragged = true;
        const dx = event.clientX - gesture.x;
        const dy = event.clientY - gesture.y;
        const elapsed = Math.max(1, event.timeStamp - gesture.t) / 1000;
        spin.x = THREE.MathUtils.lerp(spin.x, dx / elapsed, 0.5);
        spin.y = THREE.MathUtils.lerp(spin.y, dy / elapsed, 0.5);
        turnView(viewRef.current, dx, dy);
        gesture.x = event.clientX;
        gesture.y = event.clientY;
        gesture.t = event.timeStamp;
      };
      const onPointerUp = (event: PointerEvent) => {
        if (gesture?.id !== event.pointerId) return;
        const dragged = gesture.dragged || Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) >= 6;
        // A pointer held still before release should not coast.
        if (!dragged || reducedMotion.matches || event.timeStamp - gesture.t > 70) spin.x = spin.y = 0;
        gesture = null;
        if (dragged) return;
        const rect = dom.getBoundingClientRect();
        cursor.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(cursor, camera);
        let hit: THREE.Object3D | null = raycaster.intersectObject(room.root, true)[0]?.object ?? null;
        while (hit) {
          const hotspot = hitObjects.get(hit);
          if (hotspot) {
            onSelectHotspot(hotspot);
            return;
          }
          hit = hit.parent;
        }
      };
      const cancelPointer = () => { gesture = null; };
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      const onWheel = (event: WheelEvent) => {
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
        // setSize clears the canvas; before entry the loop is idle, so ask for one fresh frame.
        if (!entryRequestedRef.current) hasRendered = false;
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
      let lastFrame = performance.now();
      const windowDayColor = new THREE.Color(0xf0efdf);
      const windowNightColor = new THREE.Color(0x2c3548);
      const keyDayColor = new THREE.Color(0xffedda);
      const keyNightColor = new THREE.Color(0x9fb3d9);
      const drawerBaseZ = room.topDrawerGroup.position.z;
      const curtain: ScalarTween = { value: curtainRef.current ? 1 : 0, from: 0, to: curtainRef.current ? 1 : 0, start: 0 };
      const drawer: ScalarTween = { value: 0, from: 0, to: 0, start: 0 };
      for (const panel of room.curtainPanels) panel.scale.x = 1 - curtain.value * 0.79;
      room.lampSpotlight.shadow.autoUpdate = false;
      room.lampSpotlight.shadow.needsUpdate = true;

      // Focus moves are timed and eased so position, aim and zoom arrive together.
      // The aim point travels with the camera, which keeps the subject framed mid-flight.
      const flight = {
        active: false,
        start: 0,
        duration: 1,
        lookDistance: 1.5,
        fromPos: new THREE.Vector3(),
        fromLook: new THREE.Vector3(),
        fromZoom: 1,
      };
      const flightLook = new THREE.Vector3();
      const forward = new THREE.Vector3();
      let lastFocus: HotspotConfig | null = null;

      const animate = () => {
        rafId = window.requestAnimationFrame(animate);
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastFrame) / 1000);
        lastFrame = now;
        if (document.hidden || (hasRendered && !entryRequestedRef.current)) return;

        const isDark = themeRef.current === "dark";
        const isLampOn = lampRef.current;
        const view = viewRef.current;
        const instant = !hasRendered || reducedMotion.matches;

        // Coast after a flick, decaying over roughly half a second.
        if (!gesture && !view.focus && (Math.abs(spin.x) > 4 || Math.abs(spin.y) > 4)) {
          turnView(view, spin.x * dt, spin.y * dt);
          const decay = Math.exp(-6 * dt);
          spin.x *= decay;
          spin.y *= decay;
        }

        if (view.focus) {
          lookAtMatrix.lookAt(view.focus.cameraPos, view.focus.cameraTarget, camera.up);
          cameraRotation.setFromRotationMatrix(lookAtMatrix);
        } else {
          const portraitPitch = camera.aspect < 0.78 ? -0.23 : 0;
          homeRotation.set(view.pitch + portraitPitch, view.yaw, 0, "YXZ");
          cameraRotation.setFromEuler(homeRotation);
          // Step away from the entry wall as the view turns toward it.
          const towardDesk = (1 + Math.cos(view.yaw)) / 2;
          roomViewPosition.set(-0.08 + 0.35 * Math.sin(view.yaw), 1.58, THREE.MathUtils.lerp(0.59, entryZ, towardDesk));
        }
        const targetPos = view.focus?.cameraPos ?? roomViewPosition;
        const closeUpZoom = view.focus?.zoom ?? 1.46;
        const targetZoom = view.focus ? closeUpZoom * (camera.aspect < 0.78 ? 1.14 : 1) : view.targetZoom;

        if (view.focus !== lastFocus) {
          const subject = view.focus ?? lastFocus;
          lastFocus = view.focus;
          spin.x = spin.y = 0;
          if (!instant && subject) {
            flight.active = true;
            flight.start = now;
            flight.lookDistance = subject.cameraPos.distanceTo(subject.cameraTarget);
            const travel = camera.position.distanceTo(targetPos);
            flight.duration = THREE.MathUtils.clamp(0.8 + travel * 0.18, 0.9, 1.45) * 1000;
            flight.fromPos.copy(camera.position);
            forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
            flight.fromLook.copy(camera.position).addScaledVector(forward, flight.lookDistance);
            flight.fromZoom = camera.zoom;
          }
        }

        let zoom = camera.zoom;
        if (flight.active) {
          const t = Math.min(1, (now - flight.start) / flight.duration);
          const eased = easeInOutCubic(t);
          forward.set(0, 0, -1).applyQuaternion(cameraRotation);
          flightLook.copy(targetPos).addScaledVector(forward, flight.lookDistance);
          flightLook.lerpVectors(flight.fromLook, flightLook, eased);
          camera.position.lerpVectors(flight.fromPos, targetPos, eased);
          camera.lookAt(flightLook);
          zoom = THREE.MathUtils.lerp(flight.fromZoom, targetZoom, eased);
          if (t >= 1) {
            flight.active = false;
            camera.quaternion.copy(cameraRotation);
          }
        } else {
          const cameraStep = instant ? 1 : damp(9, dt);
          camera.position.lerp(targetPos, cameraStep);
          camera.quaternion.slerp(cameraRotation, cameraStep);
          zoom = THREE.MathUtils.lerp(camera.zoom, targetZoom, cameraStep);
        }
        if (Math.abs(zoom - camera.zoom) > 0.0001) {
          camera.zoom = zoom;
          camera.updateProjectionMatrix();
        }

        if (view.focus && !focusSettledRef.current && !flight.active
          && camera.position.distanceToSquared(view.focus.cameraPos) < 0.0025
          && camera.quaternion.angleTo(cameraRotation) < 0.02
          && Math.abs(camera.zoom - targetZoom) < 0.015) {
          focusSettledRef.current = true;
          onFocusSettled(view.focus.id);
        }

        // Day/Night: the sun gives way to cool moonlight and the room leans on the lamp.
        const light = instant ? 1 : damp(4, dt);
        (scene.background as THREE.Color).lerp(isDark ? darkBg : lightBg, light);
        hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, isDark ? 0.13 : 0.84, light);
        roomKey.intensity = THREE.MathUtils.lerp(roomKey.intensity, isDark ? 0.14 : 0.94, light);
        roomKey.color.lerp(isDark ? keyNightColor : keyDayColor, light);
        fillLight.intensity = THREE.MathUtils.lerp(fillLight.intensity, isDark ? 0.05 : 0.26, light);
        scene.environmentIntensity = THREE.MathUtils.lerp(scene.environmentIntensity, isDark ? 0.05 : 0.26, light);
        room.windowGlowMaterial.color.lerp(isDark ? windowNightColor : windowDayColor, light);

        // Curtains draw at a steady, eased pace instead of snapping toward the end.
        if (driveTween(curtain, curtainRef.current ? 1 : 0, now, 1400, instant)) {
          for (const panel of room.curtainPanels) {
            panel.scale.x = 1 - curtain.value * 0.79;
          }
          roomKey.shadow.needsUpdate = true;
          room.lampSpotlight.shadow.needsUpdate = true;
        }
        room.windowLight.intensity = THREE.MathUtils.lerp(
          room.windowLight.intensity, (isDark ? 0.3 : 5) * (0.025 + 0.975 * curtain.value), instant ? 1 : damp(8, dt)
        );

        // Desk lamp: a quick warm-up rather than a slow fade.
        const lampStep = instant ? 1 : damp(14, dt);
        room.lampSpotlight.intensity = THREE.MathUtils.lerp(room.lampSpotlight.intensity, isLampOn ? (isDark ? 3.6 : 1.55) : 0, lampStep);
        room.lampPointLight.intensity = THREE.MathUtils.lerp(room.lampPointLight.intensity, isLampOn ? (isDark ? 0.4 : 0.16) : 0, lampStep);
        room.lampBulbMaterial.emissiveIntensity = THREE.MathUtils.lerp(room.lampBulbMaterial.emissiveIntensity, isLampOn ? 2.4 : 0, lampStep);

        // Pull the top drawer out while the résumé is in view.
        const drawerOpen = view.focus?.id === "resume" || activePanelRef.current === "resume";
        if (driveTween(drawer, drawerOpen ? 0.16 : 0, now, 650, instant)) {
          room.topDrawerGroup.position.z = drawerBaseZ + drawer.value;
          roomKey.shadow.needsUpdate = true;
          room.lampSpotlight.shadow.needsUpdate = true;
        }

        if (composer) composer.render(dt);
        else renderer.render(scene, camera);
        if (!hasRendered) {
          hasRendered = true;
          onReady();
        }

        // Project 3D hotspot anchors directly onto DOM buttons (zero React re-renders per frame)
        const width = container.clientWidth;
        const height = container.clientHeight;
        for (const h of room.hotspots) {
          const el = hotspotElRefs.current[h.id];
          if (!el) continue;
          projVec.copy(h.anchor).project(camera);
          const x = (projVec.x * 0.5 + 0.5) * width;
          const y = (-projVec.y * 0.5 + 0.5) * height;
          const inFront = !view.focus && projVec.z > -1 && projVec.z < 1
            && x >= 14 && x <= width - 14 && y >= 74 && y <= height - 14;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = inFront ? "1" : "0";
          el.style.pointerEvents = inFront ? "auto" : "none";
          const tabIndex = inFront ? 0 : -1;
          if (el.tabIndex !== tabIndex) el.tabIndex = tabIndex;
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
    }, [onReady, onSelectHotspot, onFocusSettled]);

    return (
      <div
        ref={containerRef}
        className="fixed inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing select-none"
        tabIndex={0}
        aria-label="Interactive 3D room. Use the arrow keys to look around."
      >
        {renderFailed && (
          <p className="fixed inset-0 grid place-items-center p-8 text-center" role="status">
            The 3D room is unavailable. You can still browse the portfolio from Contents.
          </p>
        )}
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
                  onSelectHotspot(h);
                }}
                onMouseEnter={() => setHoveredId(h.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(h.id)}
                onBlur={() => setHoveredId(null)}
                style={{ opacity: 0 }}
                className="absolute top-0 left-0 w-7 h-7 transition-opacity duration-200 flex items-center justify-center cursor-pointer group border-0 bg-transparent p-0"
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
