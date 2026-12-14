import * as THREE from "three";

function createCanvas(width: number, height: number, scale = 2) {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

const FLOOR_TILES = 4;
const FLOOR_TILE_PX = 256;
const FLOOR_GROUT = 3;

/** Porcelain tiles with per-tile shade, cloudy glaze and fine speckle; 4x4 per repeat to hide tiling. */
export function createTileFloorTexture() {
  const span = FLOOR_TILES * FLOOR_TILE_PX;
  const { canvas, ctx } = createCanvas(span, span);
  const noise = seededNoise(18);
  ctx.fillStyle = "#c9c0b1";
  ctx.fillRect(0, 0, span, span);

  for (let row = 0; row < FLOOR_TILES; row++) {
    for (let col = 0; col < FLOOR_TILES; col++) {
      const x = col * FLOOR_TILE_PX + FLOOR_GROUT / 2;
      const y = row * FLOOR_TILE_PX + FLOOR_GROUT / 2;
      const size = FLOOR_TILE_PX - FLOOR_GROUT;
      // Each tile is fired slightly differently.
      const shade = Math.round(-5 + noise() * 10);
      const warm = Math.round(noise() * 4);
      ctx.fillStyle = `rgb(${233 + shade + warm}, ${228 + shade}, ${218 + shade - warm})`;
      ctx.fillRect(x, y, size, size);

      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, size, size);
      ctx.clip();
      // Cloudy glaze: a few broad, faint blooms.
      for (let cloud = 0; cloud < 7; cloud++) {
        const cx = x + noise() * size;
        const cy = y + noise() * size;
        const r = 40 + noise() * 120;
        const bloom = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        const tone = noise() > 0.5 ? "255,252,246" : "160,148,130";
        bloom.addColorStop(0, `rgba(${tone},${0.05 + noise() * 0.06})`);
        bloom.addColorStop(1, `rgba(${tone},0)`);
        ctx.fillStyle = bloom;
        ctx.fillRect(x, y, size, size);
      }
      // Fine speckle in the body of the porcelain.
      for (let mark = 0; mark < 900; mark++) {
        ctx.fillStyle = mark % 4 ? "rgba(110,98,82,0.10)" : "rgba(255,255,255,0.16)";
        const d = 0.4 + noise() * 0.9;
        ctx.fillRect(x + noise() * size, y + noise() * size, d, d);
      }
      // Slightly rounded, lighter tile edge where the glaze thins.
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1.2;
      ctx.strokeRect(x + 0.8, y + 0.8, size - 1.6, size - 1.6);
      ctx.restore();
    }
  }
  return toTexture(canvas, 2, 2);
}

/** Matching roughness: glossy glaze, matte grout, a few dull scuffs. Green channel is read. */
export function createTileFloorRoughness() {
  const span = FLOOR_TILES * FLOOR_TILE_PX;
  const { canvas, ctx } = createCanvas(span, span, 1);
  const noise = seededNoise(31);
  ctx.fillStyle = "rgb(235,235,235)";
  ctx.fillRect(0, 0, span, span);
  for (let row = 0; row < FLOOR_TILES; row++) {
    for (let col = 0; col < FLOOR_TILES; col++) {
      const x = col * FLOOR_TILE_PX + FLOOR_GROUT / 2;
      const y = row * FLOOR_TILE_PX + FLOOR_GROUT / 2;
      const size = FLOOR_TILE_PX - FLOOR_GROUT;
      const base = 62 + Math.round(noise() * 22);
      ctx.fillStyle = `rgb(${base},${base},${base})`;
      ctx.fillRect(x, y, size, size);
      for (let scuff = 0; scuff < 5; scuff++) {
        const cx = x + noise() * size;
        const cy = y + noise() * size;
        const r = 20 + noise() * 70;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, "rgba(160,160,160,0.35)");
        g.addColorStop(1, "rgba(160,160,160,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, size, size);
      }
    }
  }
  const map = toTexture(canvas, 2, 2);
  map.colorSpace = THREE.NoColorSpace;
  return map;
}

/** Ambient occlusion for the whole floor slab: light gathers less where floor meets wall. */
export function createFloorOcclusion() {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size, 1);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  const edge = 22;
  const sides: [number, number, number, number, number, number, number, number][] = [
    [0, 0, 0, edge, 0, 0, size, edge],
    [0, size, 0, size - edge, 0, size - edge, size, edge],
    [0, 0, edge, 0, 0, 0, edge, size],
    [size, 0, size - edge, 0, size - edge, 0, edge, size],
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of sides) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.35, "rgba(0,0,0,0.2)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  }
  const map = toTexture(canvas);
  map.colorSpace = THREE.NoColorSpace;
  return map;
}

/** Faint fibres and tone drift so printed paper does not read as a flat screen. */
function addPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, seed: number) {
  const noise = seededNoise(seed);
  ctx.save();
  for (let i = 0; i < (width * height) / 22; i++) {
    ctx.fillStyle = i % 3 ? "rgba(90,78,60,0.05)" : "rgba(255,255,255,0.08)";
    ctx.fillRect(noise() * width, noise() * height, 0.5 + noise() * 1.6, 0.4);
  }
  const drift = ctx.createLinearGradient(0, 0, width, height);
  drift.addColorStop(0, "rgba(255,250,240,0.05)");
  drift.addColorStop(1, "rgba(120,100,70,0.06)");
  ctx.fillStyle = drift;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function seededNoise(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createSurfaceRelief(surface: "plaster" | "woven", repeat: number) {
  const size = 256;
  const { canvas, ctx } = createCanvas(size, size, 1);
  const pixels = ctx.createImageData(size, size);
  const noise = seededNoise(surface === "woven" ? 13 : 77);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const grain = noise() - 0.5;
      const texture = surface === "woven"
        ? 128 + 30 * Math.cos(Math.PI * x / 2) + 22 * Math.cos(Math.PI * y / 2 + Math.PI * Math.floor(x / 2)) + 34 * grain
        : 128 + 34 * grain + 12 * Math.sin((x + y) * Math.PI / 8) * Math.cos(y * Math.PI / 16);
      const offset = (y * size + x) * 4;
      pixels.data.fill(texture, offset, offset + 3);
      pixels.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const map = toTexture(canvas, repeat, repeat);
  map.colorSpace = THREE.NoColorSpace;
  return map;
}

export function createOakWoodTexture() {
  const { canvas, ctx } = createCanvas(1024, 512);
  const noise = seededNoise(42);
  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, "#886240");
  base.addColorStop(0.42, "#9d764d");
  base.addColorStop(1, "#8d6845");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  for (let line = 0; line < 1050; line++) {
    const y = noise() * 512;
    const start = noise() * 1152 - 128;
    const length = 22 + noise() * 780;
    const wave = (noise() - 0.5) * 16;
    ctx.strokeStyle = line % 4 === 0 ? "#e5bb82" : "#432a1a";
    ctx.globalAlpha = 0.03 + noise() * 0.18;
    ctx.lineWidth = 0.2 + noise() * 1.7;
    ctx.beginPath();
    ctx.moveTo(start, y);
    ctx.bezierCurveTo(start + length * 0.35, y + wave, start + length * 0.72, y - wave * 0.5, start + length, y + wave * 0.2);
    ctx.stroke();
  }

  // Long growth marks converge around small knots in the veneer.
  for (const [x, y] of [[238, 140], [778, 360]]) {
    for (let ring = 1; ring <= 10; ring++) {
      ctx.beginPath();
      ctx.ellipse(x, y, ring * 7.8, ring * 1.45, 0.025, 0, Math.PI * 2);
      ctx.globalAlpha = 0.14 - ring * 0.009;
      ctx.strokeStyle = ring % 2 ? "#3c2419" : "#d0a278";
      ctx.lineWidth = 0.6 + ring * 0.06;
      ctx.stroke();
    }
  }
  return toTexture(canvas);
}

export function createCurtainTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  const noise = seededNoise(9);
  ctx.fillStyle = "#827e6d";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 11500; i++) {
    ctx.fillStyle = i % 2 ? "#e9e3d1" : "#242318";
    ctx.globalAlpha = 0.035 + noise() * 0.11;
    ctx.fillRect(noise() * 512, noise() * 512, 0.4 + noise() * 1.7, 2 + noise() * 13);
  }
  ctx.globalAlpha = 0.12;
  for (let y = 0; y < 512; y += 2) {
    ctx.fillStyle = y % 4 ? "#b7b19f" : "#605d52";
    ctx.fillRect(0, y, 512, 0.5);
  }
  return toTexture(canvas);
}

export function createAstronautMatTexture() {
  const { canvas, ctx } = createCanvas(768, 340);
  const noise = seededNoise(15);
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, "#171d82");
  sky.addColorStop(0.35, "#46369e");
  sky.addColorStop(0.64, "#a9ba59");
  sky.addColorStop(0.73, "#bfda64");
  sky.addColorStop(1, "#272769");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 768, 340);

  for (let i = 0; i < 230; i++) {
    ctx.fillStyle = i % 8 ? "#a7b4ea" : "#f0ebfa";
    ctx.globalAlpha = 0.2 + noise() * 0.65;
    ctx.beginPath();
    ctx.arc(noise() * 768, noise() * 172, 0.3 + noise() * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const planet = ctx.createRadialGradient(616, 64, 4, 640, 88, 43);
  planet.addColorStop(0, "#6c70c8");
  planet.addColorStop(1, "#323080");
  ctx.fillStyle = planet;
  ctx.beginPath();
  ctx.arc(640, 88, 40, 0, Math.PI * 2);
  ctx.fill();

  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ["#41428f", "#2b286f", "#1c205e"][layer];
    ctx.beginPath();
    ctx.moveTo(0, 340);
    for (let x = 0; x <= 800; x += 24) {
      ctx.lineTo(x, 225 + layer * 34 - noise() * (layer < 2 ? 54 : 40));
    }
    ctx.lineTo(768, 340);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#282766";
  for (const [x, y, width] of [[47, 224, 12], [590, 238, 18], [632, 218, 20], [665, 203, 36], [703, 236, 21], [752, 230, 31]]) {
    ctx.beginPath();
    ctx.moveTo(x - width, y + 72);
    ctx.lineTo(x - width * 0.62, y + 11);
    ctx.lineTo(x + width * 0.2, y);
    ctx.lineTo(x + width * 0.72, y + 16);
    ctx.lineTo(x + width, y + 72);
    ctx.fill();
  }

  ctx.save();
  ctx.translate(153, 225);
  ctx.rotate(0.15);
  const suit = ctx.createLinearGradient(-42, 0, 48, 30);
  suit.addColorStop(0, "#9d543a");
  suit.addColorStop(0.46, "#e0ae78");
  suit.addColorStop(0.74, "#f4ce9a");
  suit.addColorStop(1, "#b37853");
  ctx.strokeStyle = suit;
  ctx.fillStyle = suit;
  ctx.lineWidth = 25;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-13, 24); ctx.lineTo(-24, 47); ctx.lineTo(-26, 80);
  ctx.moveTo(13, 27); ctx.lineTo(21, 57); ctx.lineTo(15, 83);
  ctx.moveTo(-17, -13); ctx.lineTo(-37, 10); ctx.lineTo(-47, 40);
  ctx.moveTo(20, -13); ctx.lineTo(43, -1); ctx.lineTo(53, -23);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-31, -32, 62, 73, 17);
  ctx.fill();
  ctx.fillStyle = "#a37268";
  ctx.fillRect(-20, -10, 33, 27);
  ctx.fillStyle = "#e8c898";
  ctx.fillRect(-16, -6, 25, 16);
  ctx.fillStyle = "#775b76";
  ctx.fillRect(-12, -3, 15, 7);
  ctx.fillStyle = suit;
  ctx.beginPath();
  ctx.arc(0, -49, 32, 0, Math.PI * 2);
  ctx.fill();
  const visor = ctx.createLinearGradient(-22, -67, 30, -39);
  visor.addColorStop(0, "#5b396e");
  visor.addColorStop(0.55, "#31294e");
  visor.addColorStop(1, "#b17a72");
  ctx.fillStyle = visor;
  ctx.beginPath();
  ctx.ellipse(5, -52, 24, 19, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ce9fb0";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(4, -51, 18, 14, 0.12, 3.9, 5.2);
  ctx.stroke();
  ctx.restore();

  ctx.font = "italic 600 27px Arial, sans-serif";
  ctx.fillStyle = "#eeeefa";
  ctx.fillText("oraimo", 31, 47);
  ctx.strokeStyle = "#111538";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(3, 3, 762, 334, 12);
  ctx.stroke();
  return toTexture(canvas);
}

/** Cotton cover: the chevron print from the real bed, in faded dye, with a visible weave. */
export function createBedspreadTexture() {
  const W = 384;
  const H = 576;
  const { canvas, ctx } = createCanvas(W, H, 3);
  const noise = seededNoise(64);
  const colors = ["#1d2741", "#33558f", "#5f86b4", "#a9bfd0", "#253457"];
  ctx.fillStyle = colors[0];
  ctx.fillRect(0, 0, W, H);
  // Printed dye bleeds a little at the edges of each shape.
  ctx.filter = "blur(0.6px)";
  for (let row = -1; row < 10; row++) {
    for (let column = -1; column < 7; column++) {
      const x = column * 72 + (row % 2) * 36;
      const y = row * 62;
      ctx.fillStyle = colors[((row + column * 3) % 5 + 5) % 5];
      ctx.globalAlpha = 0.86 + noise() * 0.14;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 57, y);
      ctx.lineTo(x + 78, y + 29);
      ctx.lineTo(x + 51, y + 29);
      ctx.lineTo(x + 71, y + 56);
      ctx.lineTo(x + 17, y + 56);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.filter = "none";
  ctx.globalAlpha = 1;
  // Plain weave: alternating warp and weft highlights.
  for (let y = 0; y < H; y += 1.5) {
    ctx.fillStyle = y % 3 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
    ctx.fillRect(0, y, W, 0.6);
  }
  for (let x = 0; x < W; x += 1.5) {
    ctx.fillStyle = x % 3 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.045)";
    ctx.fillRect(x, 0, 0.6, H);
  }
  // Slubs, lint and wash fading.
  for (let i = 0; i < 5200; i++) {
    ctx.fillStyle = i % 2 ? "rgba(230,236,245,0.07)" : "rgba(5,10,25,0.08)";
    ctx.fillRect(noise() * W, noise() * H, 0.5 + noise() * 3.5, 0.5);
  }
  for (let i = 0; i < 9; i++) {
    const cx = noise() * W;
    const cy = noise() * H;
    const r = 60 + noise() * 140;
    const fade = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    fade.addColorStop(0, "rgba(220,228,240,0.06)");
    fade.addColorStop(1, "rgba(220,228,240,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, H);
  }
  return toTexture(canvas);
}

export function createMacbookScreenTexture() {
  const { canvas, ctx } = createCanvas(512, 320);

  const desktop = ctx.createLinearGradient(0, 0, 512, 320);
  desktop.addColorStop(0, "#807b83");
  desktop.addColorStop(0.54, "#ae9f97");
  desktop.addColorStop(1, "#e1c6a4");
  ctx.fillStyle = desktop;
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = "#eae4dc";
  ctx.fillRect(0, 0, 512, 13);
  ctx.fillStyle = "#524a52";
  ctx.font = "7px sans-serif";
  ctx.fillText("Finder    File    Edit    View    Go    Window    Help", 14, 9);

  const drawFinder = (x: number, y: number, width: number, files: boolean) => {
    ctx.fillStyle = "#39343c";
    ctx.beginPath();
    ctx.roundRect(x, y, width, 253, 7);
    ctx.fill();
    ctx.fillStyle = "#4c4650";
    ctx.fillRect(x + 2, y + 19, 78, 222);
    ["#e18473", "#e4b977", "#91ae7d"].forEach((color, i) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + 11 + i * 9, y + 10, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });
    const locations = ["Recents", "Applications", "Desktop", "Documents", "Downloads", "Projects", "Shared"];
    locations.forEach((name, i) => {
      if (i === 4) {
        ctx.fillStyle = "#4a658c";
        ctx.fillRect(x + 5, y + 27 + i * 14, 71, 11);
      }
      ctx.fillStyle = "#d5d0d5";
      ctx.fillText(name, x + 15, y + 35 + i * 14);
    });
    if (!files) return;
    ["Portfolio", "Systems", "Notes", "Research", "Libraries", "Projects", "Tools", "Sandbox", "Design", "Samples", "Docs", "Archive", "Config", "Workspace", "Assets", "Drafts"].forEach((label, i) => {
      const fx = x + 93 + i % 4 * 62;
      const fy = y + 35 + Math.floor(i / 4) * 51;
      ctx.fillStyle = "#9ac3dc";
      ctx.fillRect(fx, fy, 14, 4);
      const folder = ctx.createLinearGradient(0, fy, 0, fy + 22);
      folder.addColorStop(0, "#b6d5e8");
      folder.addColorStop(1, "#659abf");
      ctx.fillStyle = folder;
      ctx.beginPath();
      ctx.roundRect(fx, fy + 3, 32, 20, 2);
      ctx.fill();
      ctx.fillStyle = "#e4dfe3";
      ctx.fillText(label, fx, fy + 34);
    });
  };
  drawFinder(11, 22, 300, false);
  drawFinder(130, 24, 340, true);

  ctx.fillStyle = "#ede1dacc";
  ctx.beginPath();
  ctx.roundRect(58, 291, 395, 23, 6);
  ctx.fill();
  const appColors = ["#7caeef", "#7c99bb", "#6397d4", "#efdbc7", "#e5969c", "#b7d9e5", "#d999a6", "#93c9a0"];
  for (let i = 0; i < 21; i++) {
    ctx.fillStyle = appColors[i % appColors.length];
    ctx.beginPath();
    ctx.roundRect(64 + i * 18.5, 295, 13, 14, 3);
    ctx.fill();
  }

  return toTexture(canvas);
}

export function createDellMonitorTexture() {
  const { canvas, ctx } = createCanvas(640, 380);

  // Dark IDE matching the split-pane view in Emmanuel's video
  ctx.fillStyle = "#15181C";
  ctx.fillRect(0, 0, 640, 380);

  // Left sidebar (file/project list)
  ctx.fillStyle = "#111317";
  ctx.fillRect(0, 0, 116, 380);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i === 4 ? "#4E5D73" : "#2B303A";
    ctx.fillRect(14, 24 + i * 22, 72 + ((i * 17) % 24), 7);
  }

  // Middle pane (chat / terminal log)
  ctx.fillStyle = "#191D23";
  ctx.fillRect(118, 0, 240, 380);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 3 === 0 ? "#8B98AB" : "#3A4250";
    ctx.fillRect(134, 30 + i * 28, 180 + ((i * 29) % 30), 8);
    ctx.fillRect(134, 42 + i * 28, 120 + ((i * 19) % 50), 6);
  }

  // Right pane (green-tinted diff / code view seen in the video!)
  ctx.fillStyle = "#2E4C37";
  ctx.fillRect(360, 0, 280, 380);

  // Code lines
  const codeColors = ["#E8DFC5", "#9ED9B2", "#D9A86C", "#B8D0E8"];
  ctx.font = "7px monospace";
  const snippets = ["export const workspace = createWorkspace({", "  name: 'systems',", "  const state = await context.resolve(request)", "  return response.ok({ status, result })", "  for (const item of workspace.items) {", "    console.info(item.title, item.status)", "  }", "});"];
  for (let i = 0; i < 34; i++) {
    ctx.fillStyle = codeColors[i % codeColors.length];
    ctx.fillText(snippets[(i * 7 + Math.floor(i / 8)) % snippets.length], 369 + (i % 4) * 6, 24 + i * 10);
  }

  return toTexture(canvas);
}

export function createPosterTexture() {
  const { canvas, ctx } = createCanvas(384, 512);
  ctx.fillStyle = "#F3EFE7";
  ctx.fillRect(0, 0, 384, 512);

  // Outer editorial border
  ctx.strokeStyle = "#141210";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 336, 464);

  // Top rule & kicker
  ctx.fillStyle = "#7A1F35";
  ctx.fillRect(48, 56, 288, 6);

  ctx.fillStyle = "#4A443B";
  ctx.font = "600 18px sans-serif";
  ctx.fillText("BACKEND ENGINEERING", 48, 94);

  // Geometric editorial block
  ctx.fillStyle = "#141210";
  ctx.fillRect(48, 128, 288, 180);

  ctx.fillStyle = "#7A1F35";
  ctx.beginPath();
  ctx.arc(192, 218, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#F3EFE7";
  ctx.fillRect(140, 214, 104, 8);

  // Display title
  ctx.fillStyle = "#141210";
  ctx.font = "400 42px Georgia, serif";
  ctx.fillText("EMMANUEL", 48, 376);
  ctx.fillText("OSO", 48, 424);

  ctx.fillStyle = "#7A1F35";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("Systems that move money.", 48, 460);

  addPaperGrain(ctx, 384, 512, 5);
  return toTexture(canvas);
}

/** The current month in Lagos, with today marked, so the calendar agrees with the wall clock. */
export function createCalendarTexture(today = new Date()) {
  const W = 256;
  const H = 320;
  const { canvas, ctx } = createCanvas(W, H);
  ctx.fillStyle = "#F7F3EB";
  ctx.fillRect(0, 0, W, H);

  const lagos = new Date(today.toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
  const year = lagos.getFullYear();
  const month = lagos.getMonth();
  const day = lagos.getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Monday first
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const title = lagos.toLocaleString("en-GB", { month: "short" }).toUpperCase() + " " + year;

  ctx.fillStyle = "#7A1F35";
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = "#F7EFEC";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(title, 20, 42);
  // Wire binding holes.
  ctx.fillStyle = "#3a1019";
  for (let x = 40; x < W; x += 44) {
    ctx.beginPath();
    ctx.arc(x, 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  const cellW = 32;
  const cellH = 36;
  const left = (W - cellW * 7) / 2;
  const top = 100;
  ctx.font = "600 10px sans-serif";
  ctx.fillStyle = "#8B8273";
  ctx.textAlign = "center";
  ["M", "T", "W", "T", "F", "S", "S"].forEach((label, i) => ctx.fillText(label, left + cellW * (i + 0.5), 88));

  ctx.strokeStyle = "rgba(20,18,16,0.14)";
  ctx.lineWidth = 1;
  ctx.font = "500 12px Georgia, serif";
  for (let date = 1; date <= daysInMonth; date++) {
    const slot = firstWeekday + date - 1;
    const x = left + (slot % 7) * cellW;
    const y = top + Math.floor(slot / 7) * cellH;
    ctx.strokeRect(x, y, cellW, cellH);
    if (date === day) {
      ctx.fillStyle = "rgba(122, 31, 53, 0.18)";
      ctx.fillRect(x + 2, y + 2, cellW - 4, cellH - 4);
    }
    ctx.fillStyle = slot % 7 > 4 ? "#7A1F35" : "#2b2722";
    ctx.fillText(String(date), x + cellW / 2, y + 22);
  }
  ctx.textAlign = "start";
  addPaperGrain(ctx, W, H, 12);
  return toTexture(canvas);
}

export function createStickyNoteTexture(metric: string, label: string, bg: string) {
  const { canvas, ctx } = createCanvas(160, 160);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 160, 160);

  ctx.fillStyle = "rgba(20,18,16,0.08)";
  ctx.fillRect(0, 0, 160, 20);

  ctx.fillStyle = "#141210";
  ctx.font = "700 32px Georgia, serif";
  ctx.fillText(metric, 16, 78);

  ctx.fillStyle = "#4A443B";
  ctx.font = "600 16px sans-serif";
  ctx.fillText(label, 16, 114);

  addPaperGrain(ctx, 160, 160, metric.length * 7 + label.length);
  // The free bottom edge lifts off the wall and catches less light.
  const lift = ctx.createLinearGradient(0, 110, 0, 160);
  lift.addColorStop(0, "rgba(0,0,0,0)");
  lift.addColorStop(1, "rgba(60,40,10,0.14)");
  ctx.fillStyle = lift;
  ctx.fillRect(0, 110, 160, 50);
  return toTexture(canvas);
}
