import * as THREE from "three";

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  return { canvas, ctx };
}

function toTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  return tex;
}

export function createTileFloorTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = "#EAE5DB";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle ceramic sheen variation per tile
  const tiles = 2;
  const size = 512 / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const shade = (x + y) % 2 === 0 ? "#EFEAE0" : "#EAE4D8";
      ctx.fillStyle = shade;
      ctx.fillRect(x * size + 2, y * size + 2, size - 4, size - 4);
    }
  }

  // Crisp grout lines
  ctx.strokeStyle = "#CFC7B9";
  ctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * size, 0);
    ctx.lineTo(i * size, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * size);
    ctx.lineTo(512, i * size);
    ctx.stroke();
  }

  return toTexture(canvas, 4, 4);
}

export function createOakWoodTexture() {
  const { canvas, ctx } = createCanvas(512, 256);
  ctx.fillStyle = "#9C7146";
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 256;
    ctx.fillStyle =
      i % 3 === 0 ? "rgba(68, 43, 21, 0.14)" : "rgba(182, 138, 88, 0.12)";
    ctx.fillRect(0, y, 512, 2 + (i % 3));
  }

  return toTexture(canvas, 2, 1);
}

export function createAstronautMatTexture() {
  const { canvas, ctx } = createCanvas(512, 256);

  // Deep indigo/violet night sky inspired by Emmanuel's actual desk mat
  const sky = ctx.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, "#1C2368");
  sky.addColorStop(0.5, "#3E349A");
  sky.addColorStop(0.76, "#88D65A");
  sky.addColorStop(1, "#181A45");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 256);

  // Stars
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  const stars = [
    [40, 34], [95, 22], [160, 48], [220, 28], [310, 40],
    [390, 25], [450, 55], [70, 82], [270, 74], [475, 92],
  ];
  for (const [sx, sy] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon top-right
  ctx.fillStyle = "#5B64C7";
  ctx.beginPath();
  ctx.arc(385, 58, 22, 0, Math.PI * 2);
  ctx.fill();

  // Rocky alien horizon silhouette
  ctx.fillStyle = "#1E2257";
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(0, 178);
  ctx.lineTo(55, 145);
  ctx.lineTo(110, 185);
  ctx.lineTo(185, 168);
  ctx.lineTo(270, 195);
  ctx.lineTo(345, 130);
  ctx.lineTo(400, 142);
  ctx.lineTo(445, 118);
  ctx.lineTo(512, 165);
  ctx.lineTo(512, 256);
  ctx.closePath();
  ctx.fill();

  // Stylized floating astronaut on the left side
  ctx.save();
  ctx.translate(128, 132);
  ctx.rotate(0.14);
  // Suit torso
  ctx.fillStyle = "#EFE6D8";
  ctx.beginPath();
  ctx.roundRect(-18, -14, 36, 44, 12);
  ctx.fill();
  // Helmet
  ctx.beginPath();
  ctx.arc(2, -32, 20, 0, Math.PI * 2);
  ctx.fill();
  // Visor
  ctx.fillStyle = "#483A8A";
  ctx.beginPath();
  ctx.ellipse(6, -32, 13, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Arms & legs
  ctx.strokeStyle = "#EFE6D8";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.lineTo(-40, 12);
  ctx.moveTo(18, 0);
  ctx.lineTo(38, 16);
  ctx.moveTo(-8, 30);
  ctx.lineTo(-16, 62);
  ctx.moveTo(10, 30);
  ctx.lineTo(18, 60);
  ctx.stroke();
  ctx.restore();

  // Subtle stitched edge border
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 248);

  return toTexture(canvas);
}

export function createMacbookScreenTexture() {
  const { canvas, ctx } = createCanvas(512, 320);

  // Clean dark workspace desktop + window
  ctx.fillStyle = "#16181D";
  ctx.fillRect(0, 0, 512, 320);

  // Menu bar
  ctx.fillStyle = "#22252C";
  ctx.fillRect(0, 0, 512, 18);

  // Finder / workspace window
  ctx.fillStyle = "#1F222A";
  ctx.fillRect(28, 32, 456, 240);
  ctx.strokeStyle = "#343946";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 32, 456, 240);

  // Sidebar
  ctx.fillStyle = "#191C22";
  ctx.fillRect(28, 32, 112, 240);

  // Sidebar items
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i === 1 ? "#7A1F35" : "#3A404D";
    ctx.fillRect(42, 54 + i * 22, 80, 10);
  }

  // Folder grid representing projects
  const cols = 4;
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = "#5AA6E8";
      ctx.fillRect(164 + c * 74, 60 + r * 62, 42, 30);
      ctx.fillStyle = "#8C95A6";
      ctx.fillRect(164 + c * 74, 96 + r * 62, 42, 6);
    }
  }

  // Dock
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(106, 288, 300, 22);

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
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = codeColors[i % codeColors.length];
    const indent = (i % 4) * 12;
    const w = 80 + ((i * 37) % 140);
    ctx.fillRect(376 + indent, 22 + i * 17, Math.min(w, 240 - indent), 6);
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
  ctx.fillText("VOL. 26 — THE SYSTEMS ISSUE", 48, 94);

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

  return toTexture(canvas);
}

export function createCalendarTexture() {
  const { canvas, ctx } = createCanvas(256, 320);
  ctx.fillStyle = "#F7F3EB";
  ctx.fillRect(0, 0, 256, 320);

  // Burgundy header
  ctx.fillStyle = "#7A1F35";
  ctx.fillRect(0, 0, 256, 72);

  ctx.fillStyle = "#F7EFEC";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("DEC 2026", 24, 46);

  // Grid
  ctx.strokeStyle = "rgba(20,18,16,0.18)";
  ctx.lineWidth = 2;
  const cols = 5;
  const rows = 4;
  const cellW = 42;
  const cellH = 44;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = 22 + c * cellW;
      const y = 98 + r * cellH;
      ctx.strokeRect(x, y, cellW, cellH);
      if ((r === 1 && c === 2) || (r === 2 && c === 4)) {
        ctx.fillStyle = "rgba(122, 31, 53, 0.2)";
        ctx.fillRect(x + 4, y + 4, cellW - 8, cellH - 8);
      }
    }
  }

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

  return toTexture(canvas);
}
