import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { PanelId } from "@/data/portfolio";
import {
  createAstronautMatTexture,
  createBedspreadTexture,
  createCalendarTexture,
  createCurtainTexture,
  createDellMonitorTexture,
  createMacbookScreenTexture,
  createOakWoodTexture,
  createPosterTexture,
  createStickyNoteTexture,
  createSurfaceRelief,
  createTileFloorTexture,
  createTileFloorRoughness,
} from "./textures";

export const ROOM_WIDTH = 5.55;
export const ROOM_DEPTH = 5.05;

export type HotspotId = PanelId | "lamp" | "chair" | "bed" | "clock";

export interface HotspotConfig {
  id: HotspotId;
  label: string;
  objectName: string;
  object: THREE.Object3D;
  zoom?: number;
  anchor: THREE.Vector3;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
}

export interface RoomHandles {
  root: THREE.Group;
  bakedOcclusion?: boolean;
  hotspots: HotspotConfig[];
  lampBulbMaterial: THREE.MeshStandardMaterial;
  lampSpotlight: THREE.SpotLight;
  curtainPanels: THREE.Object3D[];
  windowLight: THREE.PointLight;
  lampPointLight: THREE.PointLight;
  windowGlowMaterial: THREE.MeshBasicMaterial;
  topDrawerGroup: THREE.Object3D;
  clockHourHand: THREE.Object3D;
  clockMinuteHand: THREE.Object3D;
  disposables: Array<{ dispose: () => void }>;
}

export function buildWorkspaceRoom(): RoomHandles {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const roundedBox = (width: number, height: number, depth: number, radius: number) =>
    track(new RoundedBoxGeometry(width, height, depth, 3, radius));

  // Materials
  const floorTex = track(createTileFloorTexture());
  const oakTex = track(createOakWoodTexture());
  const curtainTex = track(createCurtainTexture());
  curtainTex.wrapS = curtainTex.wrapT = THREE.RepeatWrapping;
  curtainTex.repeat.set(3, 4);
  const matTex = track(createAstronautMatTexture());
  const macTex = track(createMacbookScreenTexture());
  const dellTex = track(createDellMonitorTexture());
  const posterTex = track(createPosterTexture());
  const calTex = track(createCalendarTexture());
  const plaster = track(createSurfaceRelief("plaster", 6));
  const fabric = track(createSurfaceRelief("woven", 5));

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      bumpMap: floorTex,
      bumpScale: 0.01,
      roughnessMap: track(createTileFloorRoughness()),
      roughness: 1,
      metalness: 0,
    })
  );
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe4e1d9,
      bumpMap: plaster,
      bumpScale: 0.008,
      roughness: 0.93,
    })
  );
  const baseboardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc9c6bc,
      roughness: 0.65,
    })
  );
  const curtainMat = track(
    new THREE.MeshPhysicalMaterial({
      map: curtainTex,
      bumpMap: fabric,
      bumpScale: 0.008,
      vertexColors: true,
      roughness: 0.94,
      side: THREE.DoubleSide,
      sheen: 0.6,
      sheenRoughness: 0.7,
      sheenColor: 0xd8d2bd,
    })
  );
  const oakMat = track(
    new THREE.MeshStandardMaterial({
      map: oakTex,
      bumpMap: oakTex,
      bumpScale: 0.018,
      roughness: 0.49,
      metalness: 0.05,
    })
  );
  const darkPanelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d1b19,
      roughness: 0.65,
      metalness: 0.12,
    })
  );
  const spaceBlackMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x202226,
      roughness: 0.48,
      metalness: 0.46,
    })
  );
  const silverMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb9bdc2,
      roughness: 0.34,
      metalness: 0.72,
    })
  );
  const espressoWoodMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x2d3540,
      roughness: 0.52,
      metalness: 0.06,
    })
  );
  const cushionMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x364253,
      bumpMap: fabric,
      bumpScale: 0.014,
      roughness: 0.9,
      sheen: 0.5,
      sheenRoughness: 0.6,
      sheenColor: 0x8a8076,
    })
  );
  const navyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x264975,
      roughness: 0.5,
      metalness: 0.15,
    })
  );

  // The camera starts just inside the four walls, with open sky above.
  const roomW = ROOM_WIDTH;
  const roomD = ROOM_DEPTH;
  const wallH = 3.52;
  const wallT = 0.12;
  const addShell = (size: [number, number, number], position: [number, number, number], material: THREE.Material) => {
    const mesh = new THREE.Mesh(track(new THREE.BoxGeometry(...size)), material);
    mesh.position.set(...position);
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  };

  addShell([roomW, 0.12, roomD], [0, -0.06, 0], floorMat);
  const backZ = -roomD / 2 + wallT / 2;
  const window = { x: -0.47, bottom: 0.72, width: 2.72, height: 1.82 };
  const windowTop = window.bottom + window.height;
  const windowLeft = window.x - window.width / 2;
  const windowRight = window.x + window.width / 2;
  for (const [from, to] of [[-roomW / 2, windowLeft], [windowRight, roomW / 2]]) {
    addShell([to - from, wallH, wallT], [(from + to) / 2, wallH / 2, backZ], wallMat);
  }
  addShell([window.width, window.bottom, wallT], [window.x, window.bottom / 2, backZ], wallMat);
  addShell([window.width, wallH - windowTop, wallT], [window.x, (wallH + windowTop) / 2, backZ], wallMat);
  for (const side of [-1, 1]) {
    addShell([wallT, wallH, roomD], [side * (roomW - wallT) / 2, wallH / 2, 0], wallMat);
    addShell([0.024, 0.11, roomD - wallT * 2], [side * (roomW / 2 - wallT - 0.012), 0.055, 0], baseboardMat);
  }
  addShell([roomW - wallT * 2, 0.11, 0.024], [0, 0.055, -roomD / 2 + wallT + 0.012], baseboardMat);

  const doorCenter = 0.63;
  const doorWidth = 0.97;
  const doorHeight = 2.19;
  const frontZ = roomD / 2 - wallT / 2;
  const doorLeft = doorCenter - doorWidth / 2;
  const doorRight = doorCenter + doorWidth / 2;
  for (const [from, to] of [[-roomW / 2, doorLeft], [doorRight, roomW / 2]]) {
    addShell([to - from, wallH, wallT], [(from + to) / 2, wallH / 2, frontZ], wallMat);
    addShell([to - from, 0.11, 0.024], [(from + to) / 2, 0.055, frontZ - wallT / 2 - 0.012], baseboardMat);
  }
  addShell([doorWidth, wallH - doorHeight, wallT], [doorCenter, (wallH + doorHeight) / 2, frontZ], wallMat);
  const wood = track(new THREE.TextureLoader().load("/room-walnut.webp"));
  wood.colorSpace = THREE.SRGBColorSpace;
  const doorMat = track(new THREE.MeshStandardMaterial({ color: 0xc5d3e6, map: wood, bumpMap: wood, bumpScale: 0.010, roughness: 0.59 }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0x9aabc1, roughness: 0.32, metalness: 0.7 }));
  addShell([doorWidth, doorHeight, 0.065], [doorCenter, doorHeight / 2, frontZ], doorMat);
  for (const x of [doorLeft, doorRight]) {
    addShell([0.065, doorHeight + 0.035, 0.045], [x, (doorHeight + 0.035) / 2, frontZ - 0.064], espressoWoodMat);
  }
  addShell([doorWidth + 0.065, 0.065, 0.045], [doorCenter, doorHeight, frontZ - 0.064], espressoWoodMat);
  for (const [height, y] of [[0.88, 1.52], [0.66, 0.64]]) {
    addShell([doorWidth - 0.25, height, 0.022], [doorCenter, y, frontZ - 0.043], doorMat);
  }
  addShell([0.032, 0.29, 0.016], [doorRight - 0.11, 1.04, frontZ - 0.067], steelMat);
  addShell([0.019, 0.24, 0.045], [doorRight - 0.11, 1.05, frontZ - 0.093], steelMat);

  // The view sits behind the cutout so the jamb and sash retain real depth.
  const curtainZ = backZ + 0.14;
  const windowFrame = track(new THREE.MeshStandardMaterial({ color: 0x44423b, roughness: 0.52 }));
  for (const x of [windowLeft, window.x, windowRight]) {
    const width = x === window.x ? 0.036 : 0.052;
    addShell([width, window.height + 0.045, 0.082], [x, window.bottom + window.height / 2, backZ + 0.042], windowFrame);
  }
  for (const y of [window.bottom, windowTop]) {
    addShell([window.width + 0.052, 0.053, 0.083], [window.x, y, backZ + 0.042], windowFrame);
  }
  addShell([window.width + 0.15, 0.036, 0.20], [window.x, window.bottom - 0.025, backZ + 0.08], baseboardMat);
  const garden = track(new THREE.TextureLoader().load("/room-garden.webp"));
  garden.colorSpace = THREE.SRGBColorSpace;
  const windowGlowMaterial = track(new THREE.MeshBasicMaterial({
    map: garden,
    color: 0xe8e9da,
    toneMapped: false,
  }));
  const windowPane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(window.width + 0.55, window.height + 0.36)),
    windowGlowMaterial
  );
  windowPane.position.set(window.x, window.bottom + window.height / 2, backZ - 0.13);
  root.add(windowPane);

  const windowLight = new THREE.PointLight(0xfffbf0, 4.5, 7, 2);
  windowLight.position.set(window.x, 2.08, curtainZ - 0.25);
  root.add(windowLight);

  const rod = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 3.35, 24)), darkPanelMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(-0.47, 2.7, curtainZ);
  root.add(rod);

  const curtainPanels = [[-2.08, 1.58, 0, 1], [1.145, 1.668, 1.7, -1]].map(([edge, width, phase, direction]) => {
    const cloth = track(new THREE.PlaneGeometry(width, 2.56, 168, 40));
    const positions = cloth.attributes.position;
    const foldShading = new Float32Array(positions.count * 3);
    for (let i = 0; i < positions.count; i++) {
      const u = positions.getX(i) / width + 0.5;
      const v = positions.getY(i) / 2.56 + 0.5;
      const fold = u * Math.PI * 16 + phase + (1 - v) * Math.sin(u * 21 + phase) * 0.43;
      const x = direction * u * width + (1 - v) * Math.sin(u * 17 + phase) * 0.012;
      const y = 0.12 + v * 2.56 + (1 - v) ** 7 * (0.02 + Math.cos(fold) * 0.018);
      const z = curtainZ + Math.cos(fold) * (0.045 + (1 - v) * 0.041) + 0.012 * Math.sin(fold * 2);
      positions.setXYZ(i, x, y, z - curtainZ);
      const occlusion = 1 - 0.43 * ((1 - Math.cos(fold)) / 2) ** 2;
      foldShading.fill(occlusion, i * 3, i * 3 + 3);
    }
    cloth.setAttribute("color", new THREE.BufferAttribute(foldShading, 3));
    cloth.computeVertexNormals();
    const panel = new THREE.Mesh(cloth, curtainMat);
    panel.position.set(edge, 0, curtainZ);
    panel.castShadow = true;
    panel.receiveShadow = true;
    root.add(panel);
    return panel;
  });

  // =========================================================
  // 3. EMMANUEL'S REAL DESK (Warm oak top + black left panel + 3-drawer right pedestal)
  // =========================================================
  const deskGroup = new THREE.Group();
  const deskW = 2.45;
  const deskD = 1.06;
  const deskH = 0.94;
  const deskZ = -roomD / 2 + wallT + 0.72;
  const deskX = -0.73;
  deskGroup.position.set(deskX, 0, deskZ);

  // Tabletop
  const topGeo = roundedBox(deskW, 0.055, deskD, 0.017);
  const tabletop = new THREE.Mesh(topGeo, oakMat);
  tabletop.position.set(0, deskH - 0.0275, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskGroup.add(tabletop);

  // Cable grommet (back-left)
  const grommetGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 40));
  const grommet = new THREE.Mesh(grommetGeo, darkPanelMat);
  grommet.position.set(-deskW / 2 + 0.25, deskH + 0.003, -deskD / 2 + 0.2);
  const grommetSlot = new THREE.Mesh(roundedBox(0.053, 0.003, 0.019, 0.001), track(new THREE.MeshBasicMaterial({ color: 0x090909 })));
  grommetSlot.position.copy(grommet.position);
  grommetSlot.position.y += 0.006;
  deskGroup.add(grommet, grommetSlot);

  // Left dark side leg panel
  const leftLegGeo = track(new THREE.BoxGeometry(0.05, deskH - 0.055, deskD - 0.08));
  const leftLeg = new THREE.Mesh(leftLegGeo, darkPanelMat);
  leftLeg.position.set(-deskW / 2 + 0.08, (deskH - 0.055) / 2, 0);
  leftLeg.castShadow = true;
  leftLeg.receiveShadow = true;
  deskGroup.add(leftLeg);

  // Back modesty panel
  const backModGeo = track(new THREE.BoxGeometry(deskW - 0.78, 0.48, 0.035));
  const backMod = new THREE.Mesh(backModGeo, espressoWoodMat);
  backMod.position.set(-0.3, deskH - 0.3, -deskD / 2 + 0.1);
  backMod.castShadow = true;
  deskGroup.add(backMod);

  // Right 3-drawer pedestal cabinet
  const pedW = 0.62;
  const pedH = deskH - 0.055;
  const pedD = deskD - 0.1;
  const pedX = deskW / 2 - pedW / 2 - 0.06;

  const pedBodyGeo = track(new THREE.BoxGeometry(pedW, pedH, pedD));
  const pedBody = new THREE.Mesh(pedBodyGeo, darkPanelMat);
  pedBody.position.set(pedX, pedH / 2, -0.02);
  pedBody.castShadow = true;
  pedBody.receiveShadow = true;
  deskGroup.add(pedBody);

  // 3 oak drawer fronts + black recessed handles
  const drawerFaceGeo = roundedBox(pedW - 0.028, 0.201, 0.025, 0.007);
  const pullShape = new THREE.Shape();
  pullShape.moveTo(-0.031, -0.055);
  pullShape.lineTo(0.031, -0.055);
  pullShape.lineTo(0.031, 0.023);
  pullShape.quadraticCurveTo(0.031, 0.055, 0, 0.055);
  pullShape.quadraticCurveTo(-0.031, 0.055, -0.031, 0.023);
  pullShape.closePath();
  const handleGeo = track(new THREE.ExtrudeGeometry(pullShape, { depth: 0.004, bevelEnabled: false, curveSegments: 12 }));
  const topDrawerGroup = new THREE.Group();

  const drawerHeights = [0.775, 0.558, 0.341];
  drawerHeights.forEach((dy, idx) => {
    const face = new THREE.Mesh(drawerFaceGeo, oakMat);
    const handle = new THREE.Mesh(handleGeo, darkPanelMat);
    if (idx === 0) {
      // Top drawer (interactive — Résumé)
      topDrawerGroup.position.set(pedX, dy, pedD / 2 - 0.004);
      face.position.set(0, 0, 0);
      face.castShadow = true;
      handle.position.set(0, 0, 0.015);
      // Keyhole detail on top-left of top drawer
      const lockGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.015, 12));
      const lock = new THREE.Mesh(lockGeo, silverMetalMat);
      lock.rotation.x = Math.PI / 2;
      lock.position.set(-0.21, 0.045, 0.014);
      topDrawerGroup.add(face, handle, lock);
      deskGroup.add(topDrawerGroup);
    } else {
      face.position.set(pedX, dy, pedD / 2 - 0.004);
      face.castShadow = true;
      handle.position.set(pedX, dy, pedD / 2 + 0.011);
      deskGroup.add(face, handle);
    }
  });

  root.add(deskGroup);

  // =========================================================
  // 4. ASTRONAUT DESK MAT + SPACE BLACK MACBOOK + DELL MONITOR + ORAIMO SPEAKER
  // =========================================================
  const surfaceY = deskH;

  // Printed mat with a dark bound edge.
  const matGroup = new THREE.Group();
  matGroup.position.set(deskX - 0.28, surfaceY + 0.003, deskZ + 0.13);
  const binding = new THREE.Mesh(roundedBox(1.36, 0.006, 0.60, 0.003), darkPanelMat);
  const matFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.35, 0.59)),
    track(new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.93 }))
  );
  matFace.rotation.x = -Math.PI / 2;
  matFace.position.y = 0.0032;
  matFace.receiveShadow = true;
  matGroup.add(binding, matFace);
  root.add(matGroup);

  // The laptop sits on a wedge stand in the video, above its printed mat.
  const macGroup = new THREE.Group();
  macGroup.position.set(deskX - 0.33, surfaceY + 0.011, deskZ + 0.06);
  macGroup.rotation.y = 0.025;

  const standShape = new THREE.Shape();
  standShape.moveTo(-0.155, 0);
  standShape.lineTo(0.17, 0);
  standShape.lineTo(0.17, 0.107);
  standShape.lineTo(-0.155, 0.019);
  standShape.closePath();
  const standGeo = track(new THREE.ExtrudeGeometry(standShape, { depth: 0.33, bevelEnabled: false }));
  const stand = new THREE.Mesh(standGeo, darkPanelMat);
  stand.rotation.y = Math.PI / 2;
  stand.position.x = -0.165;
  stand.castShadow = true;
  macGroup.add(stand);

  const deck = new THREE.Group();
  deck.position.set(0, 0.074, 0);
  deck.rotation.x = 0.258;
  macGroup.add(deck);
  const macBase = new THREE.Mesh(roundedBox(0.562, 0.019, 0.383, 0.008), spaceBlackMat);
  macBase.castShadow = true;
  deck.add(macBase);

  const keyboardWell = new THREE.Mesh(roundedBox(0.444, 0.003, 0.184, 0.0014), darkPanelMat);
  keyboardWell.position.set(0, 0.009, -0.061);
  deck.add(keyboardWell);
  const keyMaterial = track(new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.65 }));
  const keySize = 0.024;
  const keyLayout = [
    ["esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "●"],
    ["~", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "+", "del"],
    ["tab", "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", "⏎"],
    ["caps", "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", "↵"],
    ["shift", "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", "shift"],
    ["fn", "ctrl", "opt", "cmd", " ", "cmd", "opt", "←", "↓", "→"],
  ];
  const legendCanvas = document.createElement("canvas");
  legendCanvas.width = 1024;
  legendCanvas.height = 448;
  const legendContext = legendCanvas.getContext("2d")!;
  legendContext.fillStyle = "#a6acb4";
  legendContext.font = "500 13px sans-serif";
  legendContext.textAlign = "center";
  legendContext.textBaseline = "middle";

  const keys = new THREE.InstancedMesh(
    roundedBox(keySize, 0.0035, 0.024, 0.0015),
    keyMaterial,
    keyLayout.flat().length
  );
  deck.add(keys);
  track(keys);
  const keyTransform = new THREE.Object3D();
  const keyboardWidth = 0.444;
  const keyboardDepth = 0.184;
  let keyIndex = 0;
  keyLayout.forEach((row, rowIndex) => {
    let cursor = -keyboardWidth / 2 + 0.008;
    const units = row.map((key) => key === " " ? 5.15 : key.length > 1 && rowIndex > 0 ? 1.27 : 1);
    const pitch = (keyboardWidth - 0.016) / units.reduce((sum, width) => sum + width, 0);
    row.forEach((key, index) => {
      const width = units[index] * pitch;
      const x = cursor + width / 2;
      const z = -0.137 + rowIndex * 0.0304;
      keyTransform.position.set(x, 0.012, z);
      keyTransform.scale.set((width - 0.004) / keySize, 1, rowIndex === 0 ? 0.79 : 1);
      keyTransform.updateMatrix();
      keys.setMatrixAt(keyIndex++, keyTransform.matrix);
      legendContext.fillText(key, (x / keyboardWidth + 0.5) * 1024, ((z + 0.061) / keyboardDepth + 0.5) * 448);
      cursor += width;
    });
  });
  const legendTexture = track(new THREE.CanvasTexture(legendCanvas));
  legendTexture.colorSpace = THREE.SRGBColorSpace;
  const legend = new THREE.Mesh(
    track(new THREE.PlaneGeometry(keyboardWidth, keyboardDepth)),
    track(new THREE.MeshBasicMaterial({ map: legendTexture, transparent: true, depthWrite: false }))
  );
  legend.rotation.x = -Math.PI / 2;
  legend.position.set(0, 0.014, -0.061);
  deck.add(legend);

  const trackpad = new THREE.Mesh(roundedBox(0.235, 0.0018, 0.118, 0.0008),
    track(new THREE.MeshStandardMaterial({ color: 0x2c2f34, roughness: 0.47, metalness: 0.35 })));
  trackpad.position.set(0, 0.01, 0.118);
  deck.add(trackpad);

  // Lid + Glowing screen
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.124, -0.18);
  lidGroup.rotation.x = -0.17;

  const lidGeo = roundedBox(0.56, 0.37, 0.014, 0.006);
  const lid = new THREE.Mesh(lidGeo, spaceBlackMat);
  lid.position.set(0, 0.185, 0);
  lid.castShadow = true;
  lidGroup.add(lid);

  const macScreenMat = track(
    new THREE.MeshStandardMaterial({
      map: macTex,
      emissiveMap: macTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.45,
      roughness: 0.25,
    })
  );
  const macScreenGeo = track(new THREE.PlaneGeometry(0.525, 0.335));
  const macScreen = new THREE.Mesh(macScreenGeo, macScreenMat);
  macScreen.position.set(0, 0.188, 0.008);
  lidGroup.add(macScreen);
  const notch = new THREE.Mesh(roundedBox(0.045, 0.013, 0.002, 0.0009), darkPanelMat);
  notch.position.set(0, 0.35, 0.01);
  lidGroup.add(notch);
  macGroup.add(lidGroup);
  root.add(macGroup);

  // Dell External Monitor (Right side, angled slightly toward the user)
  const dellGroup = new THREE.Group();
  dellGroup.position.set(deskX + 0.64, surfaceY, deskZ - 0.18);
  dellGroup.rotation.y = -0.13;

  // Silver rectangular stand base
  const dellBaseGeo = roundedBox(0.42, 0.016, 0.31, 0.007);
  const dellBase = new THREE.Mesh(dellBaseGeo, silverMetalMat);
  dellBase.position.set(0, 0.008, 0.02);
  dellBase.castShadow = true;
  dellBase.receiveShadow = true;
  dellGroup.add(dellBase);

  // Silver vertical stand column
  const dellColGeo = roundedBox(0.092, 0.52, 0.04, 0.014);
  const dellCol = new THREE.Mesh(dellColGeo, silverMetalMat);
  dellCol.position.set(0, 0.27, -0.09);
  dellCol.castShadow = true;
  dellGroup.add(dellCol);

  // Monitor housing
  const dellBodyGeo = roundedBox(0.94, 0.557, 0.034, 0.013);
  const dellBody = new THREE.Mesh(dellBodyGeo, spaceBlackMat);
  dellBody.position.set(0, 0.52, -0.04);
  dellBody.castShadow = true;
  dellGroup.add(dellBody);

  // Glowing Dell IDE screen
  const dellScreenMat = track(
    new THREE.MeshStandardMaterial({
      map: dellTex,
      emissiveMap: dellTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.42,
      roughness: 0.3,
    })
  );
  const dellScreenGeo = track(new THREE.PlaneGeometry(0.915, 0.515));
  const dellScreen = new THREE.Mesh(dellScreenGeo, dellScreenMat);
  dellScreen.position.set(0, 0.528, -0.022);
  dellGroup.add(dellScreen);

  // Oraimo Bluetooth Speaker sitting right on the silver Dell monitor base!
  const speakerGeo = track(new THREE.CapsuleGeometry(0.046, 0.13, 12, 28));
  const speaker = new THREE.Mesh(speakerGeo, darkPanelMat);
  speaker.rotation.z = Math.PI / 2;
  speaker.position.set(0.02, 0.062, 0.065);
  speaker.castShadow = true;
  dellGroup.add(speaker);

  root.add(dellGroup);

  // A few visible leads connect the devices and tuck behind the desk.
  const cable = (points: [number, number, number][], thickness = 0.006) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(deskX + x, surfaceY + y, deskZ + z)));
    root.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 36, thickness, 8, false)), darkPanelMat));
  };
  cable([[-0.052, 0.074, 0.02], [0.10, 0.022, -0.067], [0.28, 0.036, -0.23], [0.47, 0.16, -0.32], [0.61, 0.38, -0.28]]);
  cable([[0.74, 0.35, -0.27], [0.93, 0.072, -0.26], [1.06, 0.013, -0.25], [1.18, 0.006, -0.18], [1.21, -0.29, -0.18]]);
  cable([[-0.60, 0.08, -0.03], [-0.78, 0.015, -0.11], [-0.89, 0.017, -0.29], [-0.97, 0.006, -0.33]], 0.0045);

  // Smartphone resting on the desk (front-right — Contact)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(deskX + 0.68, surfaceY + 0.009, deskZ + 0.3);
  phoneGroup.rotation.y = -0.35;
  const phoneGeo = track(new THREE.BoxGeometry(0.11, 0.014, 0.21));
  const phone = new THREE.Mesh(phoneGeo, spaceBlackMat);
  phone.castShadow = true;
  phoneGroup.add(phone);
  const phoneScreenGeo = track(new THREE.PlaneGeometry(0.098, 0.195));
  const phoneScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x252830,
      emissive: 0x264975,
      emissiveIntensity: 0.22,
      roughness: 0.2,
    })
  );
  const phoneScreen = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
  phoneScreen.rotation.x = -Math.PI / 2;
  phoneScreen.position.set(0, 0.008, 0);
  phoneGroup.add(phoneScreen);
  root.add(phoneGroup);

  // =========================================================
  // 5. ARTICULATED DESK LAMP (Back-left corner)
  // =========================================================
  // Built from joint positions so each arm meets the next, and the shade
  // is aimed along the same line as the spotlight it houses.
  const lampGroup = new THREE.Group();
  lampGroup.position.set(deskX - 0.96, surfaceY, deskZ - 0.22);
  const lampMetal = track(new THREE.MeshStandardMaterial({ color: 0x1f1d1b, roughness: 0.38, metalness: 0.55 }));
  const up = new THREE.Vector3(0, 1, 0);

  const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.105, 0.12, 0.026, 40)), lampMetal);
  lampBase.position.y = 0.013;
  lampBase.castShadow = true;
  lampBase.receiveShadow = true;
  lampGroup.add(lampBase);

  const shoulder = new THREE.Vector3(0, 0.05, 0);
  const elbow = new THREE.Vector3(0.05, 0.46, 0.03);
  const head = new THREE.Vector3(0.33, 0.6, 0.21);
  const lampTargetLocal = new THREE.Vector3(0.61, 0, 0.3);
  const aim = lampTargetLocal.clone().sub(head).normalize();

  const jointGeo = track(new THREE.SphereGeometry(0.021, 20, 14));
  const limb = (from: THREE.Vector3, to: THREE.Vector3, radius: number) => {
    const length = from.distanceTo(to);
    const mesh = new THREE.Mesh(track(new THREE.CylinderGeometry(radius, radius, length, 16)), lampMetal);
    mesh.position.copy(from).add(to).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
    mesh.castShadow = true;
    lampGroup.add(mesh);
  };
  limb(new THREE.Vector3(0, 0.02, 0), shoulder, 0.022);
  limb(shoulder, elbow, 0.011);
  limb(elbow, head, 0.0095);
  for (const joint of [shoulder, elbow, head]) {
    const knuckle = new THREE.Mesh(jointGeo, lampMetal);
    knuckle.position.copy(joint);
    knuckle.scale.setScalar(joint === shoulder ? 1.1 : 0.8);
    lampGroup.add(knuckle);
  }

  // Dome shade: narrow neck flaring to an open rim, revolved around its axis.
  const shadeProfile = [
    [0.001, 0.012], [0.014, 0.011], [0.025, 0.006], [0.034, -0.004], [0.044, -0.027],
    [0.057, -0.063], [0.071, -0.1], [0.084, -0.13], [0.09, -0.14],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const shadeGeo = track(new THREE.LatheGeometry(shadeProfile, 48));
  const shadeMat = track(new THREE.MeshStandardMaterial({ color: 0x264975, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide }));
  const liningMat = track(new THREE.MeshStandardMaterial({ color: 0xf1e8da, roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide }));
  const shadeOrientation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), aim);
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.copy(head).addScaledVector(aim, 0.02);
  shade.quaternion.copy(shadeOrientation);
  shade.castShadow = true;
  const lining = new THREE.Mesh(shadeGeo, liningMat);
  lining.scale.setScalar(0.96);
  shade.add(lining);
  lampGroup.add(shade);

  const lampBulbMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: new THREE.Color(0xffbe6b),
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  // Frosted diffuser across the shade opening; it faces the desk and glows when lit.
  const bulb = new THREE.Mesh(track(new THREE.CircleGeometry(0.083, 40)), lampBulbMaterial);
  bulb.position.copy(shade.position).addScaledVector(aim, 0.136);
  bulb.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), aim);
  lampGroup.add(bulb);

  // Warm desk lamp spotlight + local bounce light, placed just inside the rim.
  const lampOrigin = lampGroup.position.clone().add(head).addScaledVector(aim, 0.11);
  const lampSpotlight = new THREE.SpotLight(0xffcb85, 0, 1.37, Math.PI / 5, 0.82, 1.65);
  lampSpotlight.position.copy(lampOrigin);
  lampSpotlight.target.position.copy(lampGroup.position).add(lampTargetLocal);
  lampSpotlight.castShadow = true;
  lampSpotlight.shadow.mapSize.set(1024, 1024);
  lampSpotlight.shadow.bias = -0.0008;
  root.add(lampSpotlight, lampSpotlight.target);

  const lampPointLight = new THREE.PointLight(0xffc97d, 0, 1.4, 2);
  lampPointLight.position.copy(lampOrigin).addScaledVector(aim, 0.06);
  root.add(lampPointLight);

  root.add(lampGroup);

  // =========================================================
  // 6. CURVED WOODEN CHAIR
  const chairGroup = new THREE.Group();
  chairGroup.position.set(deskX - 0.38, 0, deskZ + 1.03);
  chairGroup.rotation.y = -0.19;

  const seatY = 0.54;
  const addChairPart = (geometry: THREE.BufferGeometry, x: number, y: number, z: number, material = espressoWoodMat) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    chairGroup.add(mesh);
    return mesh;
  };

  addChairPart(roundedBox(0.58, 0.067, 0.55, 0.031), 0, seatY, 0, cushionMat);
  addChairPart(roundedBox(0.59, 0.06, 0.57, 0.012), 0, seatY - 0.048, 0);
  const legGeo = roundedBox(0.052, 0.52, 0.051, 0.008);
  const postGeo = roundedBox(0.065, 1.27, 0.057, 0.012);
  const stretcherGeo = roundedBox(0.035, 0.048, 0.49, 0.008);
  for (const x of [-0.255, 0.255]) {
    addChairPart(legGeo, x, 0.26, -0.234).rotation.x = 0.025;
    addChairPart(postGeo, x, 0.636, 0.246).rotation.x = 0.095;
    addChairPart(stretcherGeo, x, 0.22, 0.008);
  }

  const slatGeo = roundedBox(0.050, 0.69, 0.032, 0.008);
  for (const x of [-0.132, 0, 0.132]) {
    addChairPart(slatGeo, x, 0.878, 0.271).rotation.x = 0.126;
  }

  const crest = new THREE.Shape();
  crest.moveTo(-0.292, 0.007);
  crest.bezierCurveTo(-0.293, 0.09, -0.207, 0.088, -0.131, 0.119);
  crest.bezierCurveTo(-0.069, 0.145, -0.031, 0.159, 0, 0.160);
  crest.bezierCurveTo(0.035, 0.159, 0.071, 0.145, 0.133, 0.119);
  crest.bezierCurveTo(0.214, 0.085, 0.295, 0.085, 0.291, 0.007);
  crest.bezierCurveTo(0.241, 0.039, 0.178, 0.036, 0.115, 0.006);
  crest.quadraticCurveTo(0, -0.048, -0.115, 0.006);
  crest.bezierCurveTo(-0.181, 0.039, -0.24, 0.041, -0.292, 0.007);
  const crestGeo = track(new THREE.ExtrudeGeometry(crest, {
    depth: 0.041, steps: 1, curveSegments: 16,
    bevelSegments: 3, bevelSize: 0.012, bevelThickness: 0.009,
  }));
  addChairPart(crestGeo, 0, 1.19, 0.27);
  root.add(chairGroup);

  // The blue geometric cover and charcoal headboard seen beside the desk.
  const bed = new THREE.Group();
  const bedWidth = 1.94;
  const bedLength = 2.36;
  const headboardZ = -bedLength / 2;
  bed.position.set(1.59, 0, -roomD / 2 + wallT + bedLength / 2 + 0.11);
  const bedspread = track(new THREE.MeshPhysicalMaterial({
    map: track(createBedspreadTexture()), bumpMap: fabric, bumpScale: 0.011, roughness: 0.91, sheen: 0.7, sheenRoughness: 0.65, sheenColor: 0x9fb4d4 }));
  const mattressSide = track(new THREE.MeshPhysicalMaterial({
    color: 0x24365a, bumpMap: fabric, bumpScale: 0.012, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.7, sheenColor: 0x6d84ad }));
  const headboard = track(new THREE.MeshPhysicalMaterial({
    color: 0x26272a, bumpMap: fabric, bumpScale: 0.014, roughness: 0.92, sheen: 0.45, sheenRoughness: 0.6, sheenColor: 0x6a6a70 }));
  const bedParts = [
    { size: [bedWidth - 0.035, 0.37, bedLength - 0.015, 0.033], position: [0, 0.20, 0], material: darkPanelMat },
    { size: [bedWidth, 0.16, bedLength, 0.064], position: [0, 0.44, 0.01], material: [mattressSide, mattressSide, bedspread, mattressSide, mattressSide, mattressSide] },
    { size: [bedWidth + 0.05, 1.13, 0.10, 0.036], position: [0, 0.58, headboardZ], material: headboard },
  ];
  for (const { size: [w, h, d, r], position: [x, y, z], material } of bedParts) {
    const part = new THREE.Mesh(roundedBox(w, h, d, r), material);
    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;
    bed.add(part);
  }
  const pillowMat = track(new THREE.MeshPhysicalMaterial({ color: 0x2b405e, bumpMap: fabric, bumpScale: 0.012, roughness: 0.94, sheen: 0.6, sheenRoughness: 0.65, sheenColor: 0x8aa3c8 }));
  const pillowGeo = roundedBox(0.69, 0.16, 0.42, 0.071);
  for (const x of [-0.46, 0.46]) {
    const pillow = new THREE.Mesh(pillowGeo, pillowMat);
    pillow.position.set(x, 0.59, headboardZ + 0.29);
    pillow.rotation.y = -0.05;
    pillow.castShadow = true;
    pillow.receiveShadow = true;
    bed.add(pillow);
  }
  root.add(bed);

  // =========================================================
  // 7. LEFT CREAM WALL OBJECTS (Clock, Framed Poster, Sticky Notes, Calendar)
  // =========================================================
  const leftWallX = -roomW / 2 + wallT + 0.015;

  // Live Lagos Analog Wall Clock
  const clockGroup = new THREE.Group();
  clockGroup.position.set(leftWallX + 0.02, 2.34, -1.91);
  clockGroup.rotation.y = Math.PI / 2;

  const clockRimGeo = track(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 32));
  const clockRim = new THREE.Mesh(clockRimGeo, darkPanelMat);
  clockRim.rotation.x = Math.PI / 2;
  clockRim.castShadow = true;
  clockGroup.add(clockRim);

  const clockFaceGeo = track(new THREE.CircleGeometry(0.21, 32));
  const clockFaceMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf5f1e8, roughness: 0.7 })
  );
  const clockFace = new THREE.Mesh(clockFaceGeo, clockFaceMat);
  clockFace.position.z = 0.022;
  clockGroup.add(clockFace);

  // 12 hour ticks
  const tickGeo = track(new THREE.BoxGeometry(0.012, 0.032, 0.005));
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const tick = new THREE.Mesh(tickGeo, i % 3 === 0 ? navyMat : darkPanelMat);
    tick.position.set(Math.sin(angle) * 0.175, Math.cos(angle) * 0.175, 0.026);
    tick.rotation.z = -angle;
    clockGroup.add(tick);
  }

  const hourGeo = track(new THREE.BoxGeometry(0.016, 0.11, 0.008));
  hourGeo.translate(0, 0.045, 0);
  const clockHourHand = new THREE.Mesh(hourGeo, darkPanelMat);
  clockHourHand.position.z = 0.03;
  clockGroup.add(clockHourHand);

  const minGeo = track(new THREE.BoxGeometry(0.01, 0.155, 0.008));
  minGeo.translate(0, 0.068, 0);
  const clockMinuteHand = new THREE.Mesh(minGeo, navyMat);
  clockMinuteHand.position.z = 0.035;
  clockGroup.add(clockMinuteHand);

  root.add(clockGroup);

  // Framed Editorial Poster ("About")
  const posterGroup = new THREE.Group();
  posterGroup.position.set(leftWallX + 0.02, 1.92, -0.94);
  posterGroup.rotation.y = Math.PI / 2;

  const pFrameGeo = track(new THREE.BoxGeometry(0.76, 0.98, 0.035));
  const pFrame = new THREE.Mesh(pFrameGeo, darkPanelMat);
  pFrame.castShadow = true;
  posterGroup.add(pFrame);

  const pArtGeo = track(new THREE.PlaneGeometry(0.68, 0.9));
  const pArtMat = track(
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.78 })
  );
  const pArt = new THREE.Mesh(pArtGeo, pArtMat);
  pArt.position.z = 0.02;
  posterGroup.add(pArt);
  root.add(posterGroup);

  // Sticky Notes Cluster ("Results")
  const stickySpecs = [
    { metric: "4w→10d", label: "NPS Go-Live", bg: "#bdd8fa", z: -1.91, y: 1.72, rot: -0.05 },
    { metric: "−40%", label: "Debug Time", bg: "#dee9ff", z: -1.67, y: 1.66, rot: 0.04 },
    { metric: "30+", label: "Institutions", bg: "#b6e5e9", z: -1.79, y: 1.44, rot: -0.03 },
  ];
  const notesGroup = new THREE.Group();
  const noteGeo = track(new THREE.PlaneGeometry(0.2, 0.2));
  for (const s of stickySpecs) {
    const tex = track(createStickyNoteTexture(s.metric, s.label, s.bg));
    const mat = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const note = new THREE.Mesh(noteGeo, mat);
    note.position.set(leftWallX + 0.012, s.y, s.z);
    note.rotation.y = Math.PI / 2;
    note.rotation.z = s.rot;
    note.castShadow = true;
    notesGroup.add(note);
  }

  root.add(notesGroup);

  // Wall Calendar ("Request a call")
  const calGroup = new THREE.Group();
  calGroup.position.set(leftWallX + 0.02, 1.07, -1.32);
  calGroup.rotation.y = Math.PI / 2;
  const calGeo = track(new THREE.BoxGeometry(0.44, 0.56, 0.018));
  const calMat = track(new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.8 }));
  const calMesh = new THREE.Mesh(calGeo, calMat);
  calMesh.castShadow = true;
  calGroup.add(calMesh);
  root.add(calGroup);

  const hotspots = roomHotspots({
    work: macGroup, built: dellGroup, resume: topDrawerGroup, record: notesGroup,
    about: posterGroup, book: calGroup, contact: phoneGroup, lamp: lampGroup,
    chair: chairGroup, bed, clock: clockGroup,
  });

  return {
    root,
    hotspots,
    lampBulbMaterial,
    lampSpotlight,
    curtainPanels,
    windowLight,
    lampPointLight,
    windowGlowMaterial,
    topDrawerGroup,
    clockHourHand,
    clockMinuteHand,
    disposables,
  };
}

// Both the Blender model and the procedural fallback use the same room coordinates.
export function roomHotspots(objects: Record<HotspotId, THREE.Object3D>): HotspotConfig[] {
  const deskX = -0.73;
  const deskZ = -1.685;
  const surfaceY = 0.94;
  const leftWallX = -ROOM_WIDTH / 2 + 0.135;
  const drawer = objects.resume.getWorldPosition(new THREE.Vector3());
  return [
    {
      id: "work",
      label: "Selected work",
      objectName: "MacBook",
      object: objects.work,
      anchor: new THREE.Vector3(deskX - 0.33, surfaceY + 0.33, deskZ - 0.05),
      cameraPos: new THREE.Vector3(-0.43, 1.64, -0.62),
      cameraTarget: new THREE.Vector3(deskX - 0.33, surfaceY + 0.22, deskZ + 0.04),
    },
    {
      id: "built",
      label: "Open source",
      objectName: "Dell Monitor",
      object: objects.built,
      anchor: new THREE.Vector3(deskX + 0.64, surfaceY + 0.55, deskZ - 0.17),
      cameraPos: new THREE.Vector3(0.45, 1.73, -0.60),
      cameraTarget: new THREE.Vector3(deskX + 0.64, surfaceY + 0.48, deskZ - 0.17),
    },
    {
      id: "resume",
      label: "Résumé",
      objectName: "Top Drawer",
      object: objects.resume,
      anchor: new THREE.Vector3(drawer.x, 0.78, deskZ + 0.54),
      cameraPos: new THREE.Vector3(0.68, 1.13, -0.05),
      cameraTarget: new THREE.Vector3(drawer.x, 0.69, deskZ + 0.505),
    },
    {
      id: "record",
      label: "Results",
      objectName: "Sticky Notes",
      object: objects.record,
      anchor: new THREE.Vector3(leftWallX + 0.05, 1.62, -1.79),
      cameraPos: new THREE.Vector3(leftWallX + 0.89, 1.66, -1.56),
      cameraTarget: new THREE.Vector3(leftWallX, 1.6, -1.79),
    },
    {
      id: "about",
      label: "About",
      objectName: "Framed Poster",
      object: objects.about,
      anchor: objects.about.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.05, 0, 0)),
      cameraPos: new THREE.Vector3(leftWallX + 1.31, 1.88, -0.69),
      cameraTarget: objects.about.getWorldPosition(new THREE.Vector3()),
    },
    {
      id: "book",
      label: "Request a call",
      objectName: "Wall Calendar",
      object: objects.book,
      anchor: objects.book.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.04, 0, 0)),
      cameraPos: new THREE.Vector3(leftWallX + 0.98, 1.15, -1.13),
      cameraTarget: objects.book.getWorldPosition(new THREE.Vector3()),
    },
    {
      id: "contact",
      label: "Contact",
      objectName: "Phone",
      object: objects.contact,
      anchor: new THREE.Vector3(deskX + 0.68, surfaceY + 0.06, deskZ + 0.3),
      cameraPos: new THREE.Vector3(0.35, 1.51, -0.88),
      cameraTarget: new THREE.Vector3(deskX + 0.65, surfaceY + 0.02, deskZ + 0.28),
    },
    {
      id: "lamp",
      label: "Look closer",
      objectName: "Desk Lamp",
      object: objects.lamp,
      anchor: new THREE.Vector3(deskX - 0.62, surfaceY + 0.58, deskZ + 0.0),
      cameraPos: new THREE.Vector3(-1.15, 1.63, -0.61),
      cameraTarget: new THREE.Vector3(deskX - 0.77, surfaceY + 0.36, deskZ - 0.12),
    },
    {
      id: "chair",
      label: "Look closer",
      objectName: "Wooden Chair",
      object: objects.chair,
      zoom: 1.2,
      anchor: objects.chair.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.67, 0.18)),
      cameraPos: new THREE.Vector3(-0.16, 1.5, 0.74),
      cameraTarget: objects.chair.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.66, 0)),
    },
    {
      id: "bed",
      label: "Look closer",
      objectName: "King Bed",
      object: objects.bed,
      zoom: 1.05,
      anchor: objects.bed.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.64, 0.62)),
      cameraPos: new THREE.Vector3(0.48, 1.62, 1.75),
      cameraTarget: objects.bed.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.52, 0.05)),
    },
    {
      id: "clock",
      label: "Look closer",
      objectName: "Lagos Clock",
      object: objects.clock,
      anchor: objects.clock.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.04, 0, 0)),
      cameraPos: new THREE.Vector3(leftWallX + 1.0, 2.31, -1.69),
      cameraTarget: objects.clock.getWorldPosition(new THREE.Vector3()),
    },
  ];
}
