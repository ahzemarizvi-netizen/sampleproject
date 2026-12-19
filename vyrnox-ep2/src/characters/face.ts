export type Mouth = "neutral" | "o" | "smile" | "grin" | "frown" | "worried" | "smirk";

export type Face = {
  eyeOpen: number; // 0..1.3 (1.3 = wide/surprised)
  blink: number; // 0..1
  pupilX: number; // -1..1
  pupilY: number; // -1..1
  pupilScale: number;
  browAngle: number; // + = worried (inner up), - = angry/sly
  browY: number; // + raised
  mouth: Mouth;
  mouthOpen: number; // 0..1
  smile: number; // 0..1 morph used by smile/grin
  eerie: number; // dead highlights
  glow: number; // 0..1 glowing cyan eyes (future Alex)
  lashes: number; // 0..1 eyelashes (Mom)
  lips: string | null; // lip colour (Mom)
};

export const FACE_DEFAULT: Face = {
  eyeOpen: 1, blink: 0, pupilX: 0, pupilY: 0, pupilScale: 1, browAngle: 0, browY: 0,
  mouth: "neutral", mouthOpen: 0, smile: 0, eerie: 0, glow: 0, lashes: 0, lips: null,
};

export const FACE_W = 512;
export const FACE_H = 432;

const BROW = "#3b2212";
const PUPIL = "#2b1a0e";

export const drawFace = (g: CanvasRenderingContext2D, f: Face) => {
  g.setTransform(2, 0, 0, 2, 0, 0);
  g.clearRect(0, 0, 256, 216);
  const open = Math.max(0.04, f.eyeOpen * (1 - f.blink));
  for (const side of [-1, 1]) {
    const ex = 128 + side * 44;
    const ey = 98;
    const rx = 23;
    const ry = 27 * open;
    // eye socket shadow
    g.fillStyle = "rgba(60,30,10,0.18)";
    g.beginPath(); g.ellipse(ex, ey + 2, rx + 5, 30, 0, 0, Math.PI * 2); g.fill();
    g.save();
    g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
    g.fillStyle = f.glow > 0.5 ? "#02060a" : f.eerie > 0.5 ? "#eeeae2" : "#ffffff";
    g.fill();
    g.clip();
    const px = ex + f.pupilX * 9;
    const py = ey + f.pupilY * 9;
    const pr = 13.5 * f.pupilScale;
    if (f.glow > 0.5) {
      const gr = g.createRadialGradient(px, py, 0, px, py, rx * 1.2);
      gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.35, "#5ff6ff"); gr.addColorStop(1, "rgba(0,200,255,0.2)");
      g.fillStyle = gr; g.fillRect(ex - rx, ey - ry, rx * 2, ry * 2);
      g.restore();
      continue;
    }
    g.fillStyle = PUPIL;
    g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0b0604";
    g.beginPath(); g.arc(px, py, pr * 0.55, 0, Math.PI * 2); g.fill();
    if (f.eerie < 0.5) {
      g.fillStyle = "rgba(255,255,255,0.95)";
      g.beginPath(); g.arc(px + 5, py - 6, 4.5, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(px - 4, py + 4, 2, 0, Math.PI * 2); g.fill();
    } else {
      g.fillStyle = `rgba(200,20,20,${0.55 * f.eerie})`;
      g.beginPath(); g.arc(px + 3, py - 3, 2.6, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    // upper lid line
    g.strokeStyle = "rgba(40,20,8,0.9)";
    g.lineWidth = 4;
    g.beginPath(); g.ellipse(ex, ey, rx, ry, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    if (f.lashes > 0) {
      g.strokeStyle = "#1a0e08"; g.lineWidth = 3.5;
      for (const k of [-0.6, 0, 0.6]) { const a0 = -Math.PI / 2 + k * 0.9 + side * 0.25; g.beginPath(); g.moveTo(ex + Math.cos(a0) * rx, ey + Math.sin(a0) * ry); g.lineTo(ex + Math.cos(a0) * (rx + 9) + side * 4, ey + Math.sin(a0) * (ry + 9)); g.stroke(); }
    }
    // brow
    const by = 52 - f.browY * 12 + (1 - Math.min(1, open)) * 6;
    const a = f.browAngle * 12;
    g.strokeStyle = BROW;
    g.lineCap = "round";
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(ex - side * 22, by + a * 0.2);
    g.lineTo(ex + side * 22, by + a); // outer end lower when worried
    g.stroke();
  }
  // mouth
  const mx = 128, my = 168;
  g.strokeStyle = f.lips ?? "#4a2414";
  g.fillStyle = "#3a120c";
  g.lineWidth = 6;
  g.lineCap = "round";
  g.beginPath();
  switch (f.mouth) {
    case "o": {
      const h = 10 + 16 * f.mouthOpen;
      g.ellipse(mx, my, 10 + 4 * f.mouthOpen, h, 0, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "smile":
    case "grin": {
      const w = 26 + 22 * f.smile;
      const curve = 6 + 18 * f.smile;
      g.moveTo(mx - w, my - curve * 0.3);
      g.quadraticCurveTo(mx, my + curve, mx + w, my - curve * 0.3);
      if (f.mouth === "grin" && f.mouthOpen > 0.05) {
        g.quadraticCurveTo(mx, my + curve * (1 + f.mouthOpen * 1.6), mx - w, my - curve * 0.3);
        g.fill();
        g.fillStyle = "#f4efe2";
        g.beginPath();
        g.moveTo(mx - w * 0.85, my - curve * 0.12);
        g.quadraticCurveTo(mx, my + curve * 0.95, mx + w * 0.85, my - curve * 0.12);
        g.quadraticCurveTo(mx, my + curve * 1.2, mx - w * 0.85, my - curve * 0.12);
        g.fill();
      } else g.stroke();
      break;
    }
    case "smirk":
      g.moveTo(mx - 24, my + 2);
      g.quadraticCurveTo(mx + 6, my + 8, mx + 28, my - 8);
      g.stroke();
      break;
    case "frown":
      g.moveTo(mx - 24, my + 8);
      g.quadraticCurveTo(mx, my - 8, mx + 24, my + 8);
      g.stroke();
      break;
    case "worried":
      g.moveTo(mx - 24, my + 4);
      g.bezierCurveTo(mx - 10, my - 6, mx + 6, my + 10, mx + 24, my);
      g.stroke();
      break;
    default:
      g.moveTo(mx - 20, my);
      g.lineTo(mx + 20, my + 1);
      g.stroke();
  }
};
