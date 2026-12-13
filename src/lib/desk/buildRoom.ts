import * as THREE from "three";
import { PanelId } from "@/data/portfolio";
import {
  createAstronautMatTexture,
  createCalendarTexture,
  createDellMonitorTexture,
  createMacbookScreenTexture,
  createOakWoodTexture,
  createPosterTexture,
  createStickyNoteTexture,
  createTileFloorTexture,
} from "./textures";

export type HotspotId = PanelId | "lamp";

export interface HotspotConfig {
  id: HotspotId;
  label: string;
  objectName: string;
  anchor: THREE.Vector3;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
}

export interface RoomHandles {
  root: THREE.Group;
  hotspots: HotspotConfig[];
  lampBulbMaterial: THREE.MeshStandardMaterial;
  lampSpotlight: THREE.SpotLight;
  lampPointLight: THREE.PointLight;
  windowGlowMaterial: THREE.MeshBasicMaterial;
  topDrawerGroup: THREE.Group;
  clockHourHand: THREE.Mesh;
  clockMinuteHand: THREE.Mesh;
  disposables: Array<{ dispose: () => void }>;
}

export function buildWorkspaceRoom(): RoomHandles {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Materials
  const floorTex = track(createTileFloorTexture());
  const oakTex = track(createOakWoodTexture());
  const matTex = track(createAstronautMatTexture());
  const macTex = track(createMacbookScreenTexture());
  const dellTex = track(createDellMonitorTexture());
  const posterTex = track(createPosterTexture());
  const calTex = track(createCalendarTexture());

  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.42,
      metalness: 0.04,
    })
  );
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xebe6db,
      roughness: 0.88,
    })
  );
  const baseboardMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9d1c2,
      roughness: 0.65,
    })
  );
  const curtainMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa39d8b,
      roughness: 0.92,
    })
  );
  const curtainDarkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8d8776,
      roughness: 0.94,
    })
  );
  const oakMat = track(
    new THREE.MeshStandardMaterial({
      map: oakTex,
      roughness: 0.56,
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
      roughness: 0.35,
      metalness: 0.65,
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
      color: 0x3b2b22,
      roughness: 0.52,
      metalness: 0.06,
    })
  );
  const cushionMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4b3b30,
      roughness: 0.82,
    })
  );
  const burgundyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7a1f35,
      roughness: 0.5,
      metalness: 0.15,
    })
  );

  // =========================================================
  // 1. ROOM SHELL (Cream tiles + cream cutaway walls)
  // =========================================================
  const roomW = 4.6;
  const roomD = 4.2;
  const wallH = 3.1;
  const wallT = 0.12;

  const floorGeo = track(new THREE.BoxGeometry(roomW, 0.12, roomD));
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.set(0, -0.06, 0);
  floor.receiveShadow = true;
  root.add(floor);

  // Back wall (-Z)
  const backWallGeo = track(new THREE.BoxGeometry(roomW, wallH, wallT));
  const backWall = new THREE.Mesh(backWallGeo, wallMat);
  backWall.position.set(0, wallH / 2, -roomD / 2 + wallT / 2);
  backWall.receiveShadow = true;
  root.add(backWall);

  // Left wall (-X)
  const leftWallGeo = track(new THREE.BoxGeometry(wallT, wallH, roomD));
  const leftWall = new THREE.Mesh(leftWallGeo, wallMat);
  leftWall.position.set(-roomW / 2 + wallT / 2, wallH / 2, 0);
  leftWall.receiveShadow = true;
  root.add(leftWall);

  // Baseboards
  const backBaseGeo = track(new THREE.BoxGeometry(roomW - wallT, 0.14, 0.03));
  const backBase = new THREE.Mesh(backBaseGeo, baseboardMat);
  backBase.position.set(wallT / 2, 0.07, -roomD / 2 + wallT + 0.015);
  root.add(backBase);

  const leftBaseGeo = track(new THREE.BoxGeometry(0.03, 0.14, roomD - wallT));
  const leftBase = new THREE.Mesh(leftBaseGeo, baseboardMat);
  leftBase.position.set(-roomW / 2 + wallT + 0.015, 0.07, wallT / 2);
  root.add(leftBase);

  // =========================================================
  // 2. BACK WALL WINDOW + PLEATED TAUPE/OLIVE CURTAINS
  // =========================================================
  const windowGlowMaterial = track(
    new THREE.MeshBasicMaterial({ color: 0xf7f1e3 })
  );
  const windowPaneGeo = track(new THREE.PlaneGeometry(2.75, 2.25));
  const windowPane = new THREE.Mesh(windowPaneGeo, windowGlowMaterial);
  windowPane.position.set(0.2, 1.72, -roomD / 2 + wallT + 0.01);
  root.add(windowPane);

  // Curtain rod
  const rodGeo = track(new THREE.CylinderGeometry(0.02, 0.02, 3.15, 12));
  const rod = new THREE.Mesh(rodGeo, darkPanelMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0.2, 2.86, -roomD / 2 + wallT + 0.09);
  root.add(rod);

  // Pleated curtain panels (left & right with a subtle light seam behind the desk)
  const pleatGeo = track(new THREE.CylinderGeometry(0.075, 0.085, 2.38, 12));
  const curtainGroup = new THREE.Group();
  const pleatCount = 19;
  for (let i = 0; i < pleatCount; i++) {
    // Leave a narrow ambient seam at index 9 so daylight/nightlight peeks through
    if (i === 9) continue;
    const pleat = new THREE.Mesh(
      pleatGeo,
      i % 2 === 0 ? curtainMat : curtainDarkMat
    );
    const x = -1.24 + i * 0.16;
    const zJitter = (i % 2 === 0 ? 0.015 : -0.015);
    pleat.position.set(x, 1.66, -roomD / 2 + wallT + 0.1 + zJitter);
    pleat.scale.set(1.15, 1, 0.65);
    pleat.castShadow = true;
    pleat.receiveShadow = true;
    curtainGroup.add(pleat);
  }
  root.add(curtainGroup);

  // =========================================================
  // 3. EMMANUEL'S REAL DESK (Warm oak top + black left panel + 3-drawer right pedestal)
  // =========================================================
  const deskGroup = new THREE.Group();
  const deskW = 2.45;
  const deskD = 1.06;
  const deskH = 0.94;
  const deskZ = -roomD / 2 + wallT + 0.72;
  const deskX = 0.12;
  deskGroup.position.set(deskX, 0, deskZ);

  // Tabletop
  const topGeo = track(new THREE.BoxGeometry(deskW, 0.055, deskD));
  const tabletop = new THREE.Mesh(topGeo, oakMat);
  tabletop.position.set(0, deskH - 0.0275, 0);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskGroup.add(tabletop);

  // Cable grommet (back-left)
  const grommetGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 20));
  const grommet = new THREE.Mesh(grommetGeo, darkPanelMat);
  grommet.position.set(-deskW / 2 + 0.25, deskH + 0.003, -deskD / 2 + 0.2);
  deskGroup.add(grommet);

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
  const drawerFaceGeo = track(new THREE.BoxGeometry(pedW - 0.05, 0.2, 0.025));
  const handleGeo = track(new THREE.BoxGeometry(0.06, 0.09, 0.02));
  const topDrawerGroup = new THREE.Group();

  const drawerHeights = [0.76, 0.53, 0.3];
  drawerHeights.forEach((dy, idx) => {
    const face = new THREE.Mesh(drawerFaceGeo, oakMat);
    const handle = new THREE.Mesh(handleGeo, darkPanelMat);
    if (idx === 0) {
      // Top drawer (interactive — Résumé)
      topDrawerGroup.position.set(pedX, dy, pedD / 2 - 0.01);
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
      face.position.set(pedX, dy, pedD / 2 - 0.01);
      face.castShadow = true;
      handle.position.set(pedX, dy, pedD / 2 + 0.005);
      deskGroup.add(face, handle);
    }
  });

  root.add(deskGroup);

  // =========================================================
  // 4. ASTRONAUT DESK MAT + SPACE BLACK MACBOOK + DELL MONITOR + ORAIMO SPEAKER
  // =========================================================
  const surfaceY = deskH;

  // Astronaut desk mat
  const deskMatGeo = track(new THREE.BoxGeometry(1.18, 0.007, 0.54));
  const deskMatMaterial = track(
    new THREE.MeshStandardMaterial({
      map: matTex,
      roughness: 0.85,
    })
  );
  const deskMat = new THREE.Mesh(deskMatGeo, deskMatMaterial);
  deskMat.position.set(deskX - 0.38, surfaceY + 0.004, deskZ + 0.14);
  deskMat.receiveShadow = true;
  root.add(deskMat);

  // Space Black MacBook Pro on low tilt stand
  const macGroup = new THREE.Group();
  macGroup.position.set(deskX - 0.34, surfaceY + 0.012, deskZ + 0.06);
  macGroup.rotation.y = 0.08;

  // Base
  const macBaseGeo = track(new THREE.BoxGeometry(0.56, 0.02, 0.38));
  const macBase = new THREE.Mesh(macBaseGeo, spaceBlackMat);
  macBase.position.set(0, 0.02, 0);
  macBase.rotation.x = 0.08;
  macBase.castShadow = true;
  macGroup.add(macBase);

  // Keyboard inset
  const kbGeo = track(new THREE.BoxGeometry(0.46, 0.004, 0.18));
  const kb = new THREE.Mesh(kbGeo, darkPanelMat);
  kb.position.set(0, 0.032, -0.04);
  kb.rotation.x = 0.08;
  macGroup.add(kb);

  // Lid + Glowing screen
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.035, -0.18);
  lidGroup.rotation.x = -0.22;

  const lidGeo = track(new THREE.BoxGeometry(0.56, 0.37, 0.014));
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
  macGroup.add(lidGroup);
  root.add(macGroup);

  // Dell External Monitor (Right side, angled slightly toward the user)
  const dellGroup = new THREE.Group();
  dellGroup.position.set(deskX + 0.56, surfaceY, deskZ - 0.05);
  dellGroup.rotation.y = -0.28;

  // Silver rectangular stand base
  const dellBaseGeo = track(new THREE.BoxGeometry(0.42, 0.016, 0.32));
  const dellBase = new THREE.Mesh(dellBaseGeo, silverMetalMat);
  dellBase.position.set(0, 0.008, 0.02);
  dellBase.castShadow = true;
  dellBase.receiveShadow = true;
  dellGroup.add(dellBase);

  // Silver vertical stand column
  const dellColGeo = track(new THREE.BoxGeometry(0.11, 0.52, 0.04));
  const dellCol = new THREE.Mesh(dellColGeo, silverMetalMat);
  dellCol.position.set(0, 0.27, -0.09);
  dellCol.castShadow = true;
  dellGroup.add(dellCol);

  // Monitor housing
  const dellBodyGeo = track(new THREE.BoxGeometry(0.94, 0.56, 0.036));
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
  const dellScreenGeo = track(new THREE.PlaneGeometry(0.9, 0.51));
  const dellScreen = new THREE.Mesh(dellScreenGeo, dellScreenMat);
  dellScreen.position.set(0, 0.526, -0.021);
  dellGroup.add(dellScreen);

  // Oraimo Bluetooth Speaker sitting right on the silver Dell monitor base!
  const speakerGeo = track(new THREE.CapsuleGeometry(0.055, 0.14, 8, 16));
  const speaker = new THREE.Mesh(speakerGeo, darkPanelMat);
  speaker.rotation.z = Math.PI / 2;
  speaker.position.set(0.02, 0.068, 0.04);
  speaker.castShadow = true;
  dellGroup.add(speaker);

  root.add(dellGroup);

  // Smartphone resting on the desk (front-right — Say Hello)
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
      emissive: 0x7a1f35,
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
  const lampGroup = new THREE.Group();
  lampGroup.position.set(deskX - 0.96, surfaceY, deskZ - 0.22);

  const lampBaseGeo = track(new THREE.CylinderGeometry(0.12, 0.13, 0.03, 20));
  const lampBase = new THREE.Mesh(lampBaseGeo, darkPanelMat);
  lampBase.position.y = 0.015;
  lampBase.castShadow = true;
  lampGroup.add(lampBase);

  const arm1Geo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 10));
  const arm1 = new THREE.Mesh(arm1Geo, darkPanelMat);
  arm1.position.set(0.04, 0.24, 0.04);
  arm1.rotation.z = -0.18;
  arm1.rotation.x = 0.14;
  arm1.castShadow = true;
  lampGroup.add(arm1);

  const arm2Geo = track(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 10));
  const arm2 = new THREE.Mesh(arm2Geo, darkPanelMat);
  arm2.position.set(0.2, 0.53, 0.15);
  arm2.rotation.z = -0.95;
  arm2.rotation.x = 0.24;
  arm2.castShadow = true;
  lampGroup.add(arm2);

  const shadeGeo = track(new THREE.ConeGeometry(0.11, 0.14, 20, 1, true));
  const shadeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7a1f35,
      roughness: 0.45,
      metalness: 0.2,
      side: THREE.DoubleSide,
    })
  );
  const shade = new THREE.Mesh(shadeGeo, shadeMat);
  shade.position.set(0.34, 0.56, 0.22);
  shade.rotation.z = 0.45;
  shade.rotation.x = 0.2;
  shade.castShadow = true;
  lampGroup.add(shade);

  const lampBulbMaterial = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: new THREE.Color(0xffbe6b),
      emissiveIntensity: 0,
      roughness: 0.2,
    })
  );
  const bulbGeo = track(new THREE.SphereGeometry(0.036, 14, 14));
  const bulb = new THREE.Mesh(bulbGeo, lampBulbMaterial);
  bulb.position.set(0.35, 0.52, 0.23);
  lampGroup.add(bulb);

  // Warm desk lamp spotlight + local bounce light
  const lampSpotlight = new THREE.SpotLight(0xffcb85, 0, 6.5, Math.PI / 3.1, 0.65, 1.4);
  lampSpotlight.position.set(deskX - 0.6, surfaceY + 0.56, deskZ + 0.02);
  lampSpotlight.target.position.set(deskX - 0.15, surfaceY, deskZ + 0.12);
  lampSpotlight.castShadow = true;
  lampSpotlight.shadow.mapSize.set(1024, 1024);
  root.add(lampSpotlight, lampSpotlight.target);

  const lampPointLight = new THREE.PointLight(0xffc97d, 0, 2.4, 2);
  lampPointLight.position.set(deskX - 0.6, surfaceY + 0.48, deskZ + 0.02);
  root.add(lampPointLight);

  root.add(lampGroup);

  // =========================================================
  // 6. EMMANUEL'S REAL WOODEN SLATTED CHAIR
  // =========================================================
  const chairGroup = new THREE.Group();
  chairGroup.position.set(deskX - 0.18, 0, deskZ + 0.88);
  chairGroup.rotation.y = 0.18;

  const seatY = 0.54;
  const seatGeo = track(new THREE.BoxGeometry(0.62, 0.07, 0.58));
  const seat = new THREE.Mesh(seatGeo, cushionMat);
  seat.position.set(0, seatY, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chairGroup.add(seat);

  const frameGeo = track(new THREE.BoxGeometry(0.64, 0.05, 0.6));
  const frame = new THREE.Mesh(frameGeo, espressoWoodMat);
  frame.position.set(0, seatY - 0.05, 0);
  chairGroup.add(frame);

  // 4 sturdy wooden legs
  const legGeo = track(new THREE.BoxGeometry(0.06, seatY - 0.04, 0.06));
  const legOffsets = [
    [-0.27, -0.25],
    [0.27, -0.25],
    [-0.27, 0.25],
    [0.27, 0.25],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, espressoWoodMat);
    leg.position.set(lx, (seatY - 0.04) / 2, lz);
    leg.castShadow = true;
    chairGroup.add(leg);
  }

  // High slatted backrest (outer posts + 3 vertical slats + curved crest rail)
  const postGeo = track(new THREE.BoxGeometry(0.065, 0.78, 0.055));
  for (const px of [-0.27, 0.27]) {
    const post = new THREE.Mesh(postGeo, espressoWoodMat);
    post.position.set(px, seatY + 0.39, 0.26);
    post.rotation.x = 0.06;
    post.castShadow = true;
    chairGroup.add(post);
  }

  const slatGeo = track(new THREE.BoxGeometry(0.055, 0.68, 0.025));
  for (const sx of [-0.12, 0, 0.12]) {
    const slat = new THREE.Mesh(slatGeo, espressoWoodMat);
    slat.position.set(sx, seatY + 0.38, 0.27);
    slat.rotation.x = 0.06;
    slat.castShadow = true;
    chairGroup.add(slat);
  }

  const crestGeo = track(new THREE.BoxGeometry(0.62, 0.1, 0.06));
  const crest = new THREE.Mesh(crestGeo, espressoWoodMat);
  crest.position.set(0, seatY + 0.78, 0.285);
  crest.castShadow = true;
  chairGroup.add(crest);

  root.add(chairGroup);

  // =========================================================
  // 7. LEFT CREAM WALL OBJECTS (Clock, Framed Poster, Sticky Notes, Calendar)
  // =========================================================
  const leftWallX = -roomW / 2 + wallT + 0.015;

  // Live Lagos Analog Wall Clock
  const clockGroup = new THREE.Group();
  clockGroup.position.set(leftWallX + 0.02, 2.14, -1.12);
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
    const tick = new THREE.Mesh(tickGeo, i % 3 === 0 ? burgundyMat : darkPanelMat);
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
  const clockMinuteHand = new THREE.Mesh(minGeo, burgundyMat);
  clockMinuteHand.position.z = 0.035;
  clockGroup.add(clockMinuteHand);

  root.add(clockGroup);

  // Framed Editorial Poster ("About")
  const posterGroup = new THREE.Group();
  posterGroup.position.set(leftWallX + 0.02, 1.88, 0.25);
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

  // Sticky Notes Cluster ("Track Record")
  const stickySpecs = [
    { metric: "4w→10d", label: "NPS Go-Live", bg: "#F3D98B", z: -0.58, y: 1.72, rot: -0.05 },
    { metric: "−40%", label: "Debug Time", bg: "#E9C5C8", z: -0.34, y: 1.66, rot: 0.04 },
    { metric: "30+", label: "Institutions", bg: "#D4DFC7", z: -0.46, y: 1.44, rot: -0.03 },
  ];
  const noteGeo = track(new THREE.PlaneGeometry(0.2, 0.2));
  for (const s of stickySpecs) {
    const tex = track(createStickyNoteTexture(s.metric, s.label, s.bg));
    const mat = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const note = new THREE.Mesh(noteGeo, mat);
    note.position.set(leftWallX + 0.012, s.y, s.z);
    note.rotation.y = Math.PI / 2;
    note.rotation.z = s.rot;
    root.add(note);
  }

  // Wall Calendar ("Book a Call")
  const calGroup = new THREE.Group();
  calGroup.position.set(leftWallX + 0.02, 1.76, 1.12);
  calGroup.rotation.y = Math.PI / 2;
  const calGeo = track(new THREE.BoxGeometry(0.44, 0.56, 0.018));
  const calMat = track(new THREE.MeshStandardMaterial({ map: calTex, roughness: 0.8 }));
  const calMesh = new THREE.Mesh(calGeo, calMat);
  calMesh.castShadow = true;
  calGroup.add(calMesh);
  root.add(calGroup);

  // =========================================================
  // 8. HOTSPOT ANCHORS & CAMERA FOCUS TARGETS
  // =========================================================
  const hotspots: HotspotConfig[] = [
    {
      id: "work",
      label: "Selected Systems",
      objectName: "MacBook",
      anchor: new THREE.Vector3(deskX - 0.34, surfaceY + 0.28, deskZ + 0.04),
      cameraPos: new THREE.Vector3(0.45, 2.05, 1.45),
      cameraTarget: new THREE.Vector3(deskX - 0.32, surfaceY + 0.16, deskZ + 0.04),
    },
    {
      id: "built",
      label: "Open Source & Tooling",
      objectName: "Dell Monitor",
      anchor: new THREE.Vector3(deskX + 0.56, surfaceY + 0.56, deskZ - 0.04),
      cameraPos: new THREE.Vector3(1.55, 2.1, 1.55),
      cameraTarget: new THREE.Vector3(deskX + 0.54, surfaceY + 0.44, deskZ - 0.04),
    },
    {
      id: "resume",
      label: "Résumé & Experience",
      objectName: "Top Drawer",
      anchor: new THREE.Vector3(deskX + pedX, 0.78, deskZ + pedD / 2 + 0.06),
      cameraPos: new THREE.Vector3(1.65, 1.5, 1.5),
      cameraTarget: new THREE.Vector3(deskX + pedX, 0.72, deskZ + 0.2),
    },
    {
      id: "record",
      label: "Track Record",
      objectName: "Sticky Notes",
      anchor: new THREE.Vector3(leftWallX + 0.05, 1.62, -0.46),
      cameraPos: new THREE.Vector3(0.35, 1.85, 0.4),
      cameraTarget: new THREE.Vector3(leftWallX, 1.6, -0.46),
    },
    {
      id: "about",
      label: "About",
      objectName: "Framed Poster",
      anchor: new THREE.Vector3(leftWallX + 0.05, 1.88, 0.25),
      cameraPos: new THREE.Vector3(0.5, 2.0, 1.05),
      cameraTarget: new THREE.Vector3(leftWallX, 1.85, 0.25),
    },
    {
      id: "book",
      label: "Book a Call",
      objectName: "Wall Calendar",
      anchor: new THREE.Vector3(leftWallX + 0.05, 1.76, 1.12),
      cameraPos: new THREE.Vector3(0.55, 1.9, 1.95),
      cameraTarget: new THREE.Vector3(leftWallX, 1.74, 1.12),
    },
    {
      id: "contact",
      label: "Say Hello",
      objectName: "Phone",
      anchor: new THREE.Vector3(deskX + 0.68, surfaceY + 0.06, deskZ + 0.3),
      cameraPos: new THREE.Vector3(1.65, 1.85, 1.45),
      cameraTarget: new THREE.Vector3(deskX + 0.65, surfaceY + 0.02, deskZ + 0.28),
    },
    {
      id: "lamp",
      label: "Toggle Desk Lamp",
      objectName: "Desk Lamp",
      anchor: new THREE.Vector3(deskX - 0.62, surfaceY + 0.58, deskZ + 0.0),
      cameraPos: new THREE.Vector3(0.5, 2.2, 1.6),
      cameraTarget: new THREE.Vector3(deskX - 0.72, surfaceY + 0.4, deskZ - 0.1),
    },
  ];

  return {
    root,
    hotspots,
    lampBulbMaterial,
    lampSpotlight,
    lampPointLight,
    windowGlowMaterial,
    topDrawerGroup,
    clockHourHand,
    clockMinuteHand,
    disposables,
  };
}
