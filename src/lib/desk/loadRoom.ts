import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { buildWorkspaceRoom, roomHotspots, type RoomHandles } from "./buildRoom";
import { createCalendarTexture, createCurtainTexture } from "./textures";

// The GLB contains static geometry and materials. Named parent nodes keep their
// Blender origins so the clock hands, curtains and drawer move independently.
function bindRoom(root: THREE.Group, disposables: RoomHandles["disposables"]): RoomHandles {
  const node = (name: string) => {
    const value = root.getObjectByName(name);
    if (!value) throw new Error(`Missing room node: ${name}`);
    return value;
  };
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const windowGlowMaterial = new THREE.MeshBasicMaterial({ toneMapped: false });
  const velvet = createCurtainTexture();
  velvet.flipY = false;
  velvet.wrapS = velvet.wrapT = THREE.RepeatWrapping;
  disposables.push(windowGlowMaterial, velvet);

  root.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return;
    const material = child.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) return;
    materials.set(material.name, material);
    // The key is above the ceiling. The shell receives shadows and has baked contacts.
    child.castShadow = child.parent?.name !== "Architecture";
    child.receiveShadow = true;
    if (material.name.startsWith("Eggshell")) material.color.set(0xe4e1d9);
    if (material.name.startsWith("Silver velvet")) {
      material.color.set(0xffffff);
      material.map = velvet;
    }
    if (material.name === "View") {
      windowGlowMaterial.map = material.map;
      child.material = windowGlowMaterial;
    }
    if (material.name === "Calendar") {
      const calendar = createCalendarTexture();
      calendar.flipY = false;
      disposables.push(calendar);
      material.map = calendar;
    }
  });

  const lampBulbMaterial = materials.get("Bulb");
  if (!lampBulbMaterial || !windowGlowMaterial.map || !materials.has("Calendar")) {
    throw new Error("Missing interactive room material");
  }
  lampBulbMaterial.emissive.set(0xffbe6b);
  const origin = node("LightOrigin").getWorldPosition(new THREE.Vector3());
  const target = node("LightAim").getWorldPosition(new THREE.Vector3());
  const lampSpotlight = new THREE.SpotLight(0xffcb85, 0, 1.37, Math.PI / 5, 0.82, 1.65);
  lampSpotlight.position.copy(origin);
  lampSpotlight.target.position.copy(target);
  lampSpotlight.castShadow = true;
  lampSpotlight.shadow.mapSize.set(1024, 1024);
  lampSpotlight.shadow.camera.near = 0.035;
  lampSpotlight.shadow.bias = -0.0008;
  const lampPointLight = new THREE.PointLight(0xffc97d, 0, 1.4, 2);
  lampPointLight.position.lerpVectors(origin, target, 0.1);
  const windowLight = new THREE.PointLight(0xfffbf0, 4.5, 7, 2);
  windowLight.position.set(-0.47, 2.08, -2.52);
  root.add(windowLight, lampSpotlight, lampSpotlight.target, lampPointLight);

  const topDrawerGroup = node("Drawer");
  const hotspots = roomHotspots({
    work: node("Laptop"), built: node("Monitor"), resume: topDrawerGroup,
    record: node("Notes"), about: node("Poster"), book: node("CalendarBoard"),
    contact: node("Phone"), lamp: node("Lamp"), chair: node("Chair"),
    bed: node("Bed"), clock: node("Clock"),
  });
  return {
    root, hotspots, disposables, bakedOcclusion: true, topDrawerGroup, lampBulbMaterial, lampSpotlight,
    lampPointLight, windowLight, windowGlowMaterial,
    curtainPanels: [node("DrapeLeft"), node("DrapeRight")],
    clockHourHand: node("HourPivot"),
    clockMinuteHand: node("MinutePivot"),
  };
}

function resources(root: THREE.Group) {
  const items = new Set<RoomHandles["disposables"][number]>();
  const images = new Set<ImageBitmap>();
  root.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return;
    items.add(child.geometry);
    for (const material of [child.material].flat()) {
      items.add(material);
      for (const value of Object.values(material)) {
        if (!(value instanceof THREE.Texture)) continue;
        items.add(value);
        if (typeof ImageBitmap !== "undefined" && value.image instanceof ImageBitmap) {
          images.add(value.image);
        }
      }
    }
  });
  return [...items, ...Array.from(images, image => ({ dispose: () => image.close() }))];
}

export async function loadRoom(signal: AbortSignal): Promise<RoomHandles | null> {
  let disposables: RoomHandles["disposables"] = [];
  try {
    const response = await fetch("/room.glb", { signal });
    if (!response.ok) throw new Error(`Room request failed (${response.status})`);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const { scene } = await loader.parseAsync(await response.arrayBuffer(), "/");
    disposables = resources(scene);
    signal.throwIfAborted();
    return bindRoom(scene, disposables);
  } catch (error) {
    for (const resource of disposables) resource.dispose();
    if (signal.aborted) return null;
    console.warn("Using the procedural room because the Blender scene failed to load.", error);
    return buildWorkspaceRoom();
  }
}
