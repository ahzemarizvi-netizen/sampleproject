import * as THREE from "three";
import { mulberry32 } from "./time";

/** All textures are procedural (no remote assets). Each is created once per tab and cached. */
const cache = new Map<string, THREE.Texture>();

export const make = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, repeat?: [number, number], srgb = true) => {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, mulberry32(key.length * 9973 + w));
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  cache.set(key, t);
  return t;
};

export const disposeTextures = () => {
  cache.forEach((t) => t.dispose());
  cache.clear();
};

const speckle = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, alpha: number, light = false) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = light ? `rgba(255,255,255,${r() * alpha})` : `rgba(0,0,0,${r() * alpha})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
  }
};

export const woodFloor = (rx = 4, ry = 4) =>
  make(`floor${rx}x${ry}`, 512, 512, (g, r) => {
    const rows = 8;
    for (let i = 0; i < rows; i++) {
      const base = 38 + r() * 18;
      g.fillStyle = `rgb(${base + 22},${base + 8},${base - 6})`;
      g.fillRect(0, (i * 512) / rows, 512, 512 / rows);
      for (let k = 0; k < 40; k++) {
        g.strokeStyle = `rgba(20,10,4,${0.15 + r() * 0.25})`;
        g.lineWidth = 0.6 + r();
        const y = (i * 512) / rows + r() * (512 / rows);
        g.beginPath();
        g.moveTo(0, y);
        g.bezierCurveTo(170, y + r() * 4 - 2, 340, y + r() * 4 - 2, 512, y);
        g.stroke();
      }
      g.fillStyle = "rgba(5,2,0,0.85)";
      g.fillRect(0, (i * 512) / rows, 512, 2.5);
      const off = r() * 512;
      g.fillRect(off, (i * 512) / rows, 3, 512 / rows);
    }
    speckle(g, r, 512, 512, 2500, 0.25);
  }, [rx, ry]);

export const wallpaper = (rx = 3, ry = 1.5) =>
  make(`wall${rx}x${ry}`, 512, 512, (g, r) => {
    g.fillStyle = "#2b3a32";
    g.fillRect(0, 0, 512, 512);
    // vertical stripes + damask diamonds
    for (let x = 0; x < 512; x += 64) {
      g.fillStyle = "rgba(0,0,0,0.18)";
      g.fillRect(x, 0, 6, 512);
      g.fillStyle = "rgba(190,170,110,0.10)";
      g.fillRect(x + 30, 0, 3, 512);
    }
    g.fillStyle = "rgba(200,180,120,0.12)";
    for (let y = 0; y < 512; y += 64)
      for (let x = 0; x < 512; x += 64) {
        const cx = x + 32, cy = y + ((x / 64) % 2 ? 32 : 0) + 16;
        g.beginPath();
        g.moveTo(cx, cy - 14); g.lineTo(cx + 9, cy); g.lineTo(cx, cy + 14); g.lineTo(cx - 9, cy);
        g.closePath(); g.fill();
      }
    // water stains and grime
    for (let i = 0; i < 14; i++) {
      const gx = r() * 512, gy = r() * 512, rad = 30 + r() * 90;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
      gr.addColorStop(0, `rgba(40,30,10,${0.25 + r() * 0.25})`);
      gr.addColorStop(1, "rgba(40,30,10,0)");
      g.fillStyle = gr;
      g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }
    const low = g.createLinearGradient(0, 380, 0, 512);
    low.addColorStop(0, "rgba(0,0,0,0)");
    low.addColorStop(1, "rgba(10,6,0,0.55)");
    g.fillStyle = low;
    g.fillRect(0, 0, 512, 512);
    speckle(g, r, 512, 512, 3000, 0.2);
  }, [rx, ry]);

export const siding = (rx = 4, ry = 3) =>
  make(`siding${rx}x${ry}`, 256, 256, (g, r) => {
    for (let i = 0; i < 8; i++) {
      const b = 70 + r() * 20;
      const grd = g.createLinearGradient(0, i * 32, 0, i * 32 + 32);
      grd.addColorStop(0, `rgb(${b},${b + 4},${b + 8})`);
      grd.addColorStop(1, `rgb(${b - 30},${b - 26},${b - 22})`);
      g.fillStyle = grd;
      g.fillRect(0, i * 32, 256, 32);
    }
    for (let i = 0; i < 10; i++) {
      g.fillStyle = `rgba(20,30,20,${0.2 + r() * 0.3})`;
      g.fillRect(r() * 256, r() * 256, 3, 20 + r() * 60);
    }
    speckle(g, r, 256, 256, 1500, 0.3);
  }, [rx, ry]);

export const roof = (rx = 6, ry = 4) =>
  make(`roof${rx}x${ry}`, 256, 256, (g, r) => {
    g.fillStyle = "#1d1a1c";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32)
      for (let x = (y / 32) % 2 ? -16 : 0; x < 256; x += 32) {
        const b = 25 + r() * 25;
        g.fillStyle = `rgb(${b},${b - 3},${b})`;
        g.fillRect(x + 1, y + 1, 30, 30);
        g.fillStyle = "rgba(0,0,0,0.5)";
        g.fillRect(x, y + 28, 32, 4);
      }
    speckle(g, r, 256, 256, 1200, 0.3, true);
  }, [rx, ry]);

export const ground = (rx = 30, ry = 30) =>
  make(`ground${rx}x${ry}`, 512, 512, (g, r) => {
    g.fillStyle = "#1b2418";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      const v = r();
      g.fillStyle = v > 0.6 ? `rgba(60,80,40,${r() * 0.5})` : v > 0.3 ? `rgba(30,24,16,${r() * 0.6})` : `rgba(90,100,70,${r() * 0.25})`;
      const x = r() * 512, y = r() * 512;
      g.fillRect(x, y, 1 + r() * 2, 2 + r() * 6);
    }
    for (let i = 0; i < 12; i++) {
      const gx = r() * 512, gy = r() * 512, rad = 20 + r() * 70;
      const gr = g.createRadialGradient(gx, gy, 0, gx, gy, rad);
      gr.addColorStop(0, "rgba(40,30,18,0.5)");
      gr.addColorStop(1, "rgba(40,30,18,0)");
      g.fillStyle = gr;
      g.fillRect(gx - rad, gy - rad, rad * 2, rad * 2);
    }
  }, [rx, ry]);

export const gravel = (rx = 1, ry = 6) =>
  make(`gravel${rx}x${ry}`, 256, 256, (g, r) => {
    g.fillStyle = "#3a3530";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) {
      const b = 40 + r() * 60;
      g.fillStyle = `rgb(${b},${b - 4},${b - 8})`;
      g.fillRect(r() * 256, r() * 256, 2 + r() * 3, 2 + r() * 3);
    }
  }, [rx, ry]);

export const doorWood = () =>
  make("door", 256, 512, (g, r) => {
    g.fillStyle = "#3a2216";
    g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 120; i++) {
      g.strokeStyle = `rgba(15,6,2,${0.1 + r() * 0.3})`;
      const x = r() * 256;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + r() * 6 - 3, 512); g.stroke();
    }
    const panel = (x: number, y: number, w: number, h: number) => {
      g.strokeStyle = "rgba(0,0,0,0.65)"; g.lineWidth = 6; g.strokeRect(x, y, w, h);
      g.strokeStyle = "rgba(120,80,50,0.35)"; g.lineWidth = 2; g.strokeRect(x + 5, y + 5, w - 10, h - 10);
    };
    panel(28, 30, 84, 190); panel(144, 30, 84, 190); panel(28, 260, 84, 220); panel(144, 260, 84, 220);
    speckle(g, r, 256, 512, 2000, 0.3);
    // scratches
    g.strokeStyle = "rgba(160,120,90,0.35)"; g.lineWidth = 1;
    for (let i = 0; i < 12; i++) { const x = 60 + r() * 140, y = 180 + r() * 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 30, y + r() * 50); g.stroke(); }
  });

export const fabric = (color: string, key: string) =>
  make(`fabric-${key}`, 128, 128, (g, r) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) { g.fillStyle = `rgba(255,255,255,${0.015 + r() * 0.02})`; g.fillRect(0, y, 128, 1); }
    speckle(g, r, 128, 128, 700, 0.18);
    speckle(g, r, 128, 128, 300, 0.05, true);
  }, [2, 2]);

export const rug = () =>
  make("rug", 256, 512, (g, r) => {
    g.fillStyle = "#4a1614"; g.fillRect(0, 0, 256, 512);
    g.strokeStyle = "#8a6a3a"; g.lineWidth = 8; g.strokeRect(14, 14, 228, 484);
    g.strokeStyle = "#2a0a08"; g.lineWidth = 4; g.strokeRect(34, 34, 188, 444);
    g.fillStyle = "rgba(140,100,60,0.4)";
    for (let y = 70; y < 460; y += 56) { g.beginPath(); g.moveTo(128, y - 22); g.lineTo(150, y); g.lineTo(128, y + 22); g.lineTo(106, y); g.fill(); }
    speckle(g, r, 256, 512, 4000, 0.35);
  });

/** soft cloud used for drifting volumetric fog cards */
export const fogCard = () =>
  make("fog", 256, 256, (g, r) => {
    for (let i = 0; i < 60; i++) {
      const x = 50 + r() * 156, y = 70 + r() * 116, rad = 20 + r() * 60;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, "rgba(255,255,255,0.10)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    }
  });

export const radial = (key: string, inner: string, outer = "rgba(0,0,0,0)") =>
  make(`radial-${key}`, 128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, inner);
    gr.addColorStop(1, outer);
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
  });

/** light-shaft gradient for volumetric beams (bright at the source, fading out) */
export const beam = () =>
  make("beam", 64, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
    const side = g.createLinearGradient(0, 0, 64, 0);
    side.addColorStop(0, "rgba(0,0,0,1)");
    side.addColorStop(0.5, "rgba(0,0,0,0)");
    side.addColorStop(1, "rgba(0,0,0,1)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = side;
    g.fillRect(0, 0, 64, 256);
  });

/** Framed photograph of Alex (variant changes pose/background so the wall feels like a real collection). */
export const alexPhoto = (variant: number) =>
  make(`photo${variant}`, 256, 320, (g, r) => {
    const bgs = ["#6b5a45", "#40505a", "#5a4048", "#4c5a40", "#5a5550", "#3e4658"];
    g.fillStyle = "#1a120c"; g.fillRect(0, 0, 256, 320); // frame
    g.fillStyle = "#c9b98f"; g.fillRect(16, 16, 224, 288); // mat
    const bx = 34, by = 34, bw = 188, bh = 252;
    g.fillStyle = bgs[variant % bgs.length]; g.fillRect(bx, by, bw, bh);
    const cx = bx + bw / 2 + (variant % 3 - 1) * 18;
    // hoodie
    g.fillStyle = "#151517"; g.fillRect(cx - 62, by + 160, 124, 100);
    g.fillStyle = "#0c0c0d"; g.fillRect(cx - 30, by + 150, 60, 20);
    g.fillStyle = "#ddd"; g.fillRect(cx - 12, by + 172, 3, 30); g.fillRect(cx + 9, by + 172, 3, 30);
    // head
    g.fillStyle = "#f2c79a"; g.fillRect(cx - 44, by + 60, 88, 92);
    g.fillStyle = "#5a3418"; g.fillRect(cx - 48, by + 50, 96, 26); g.fillRect(cx - 48, by + 50, 14, 50); g.fillRect(cx + 34, by + 50, 14, 44); g.fillRect(cx - 20, by + 70, 30, 12);
    // face
    g.fillStyle = "#fff"; g.fillRect(cx - 26, by + 92, 18, 20); g.fillRect(cx + 8, by + 92, 18, 20);
    g.fillStyle = "#2a1a10"; g.fillRect(cx - 21 + (variant % 2) * 4, by + 97, 9, 12); g.fillRect(cx + 13 + (variant % 2) * 4, by + 97, 9, 12);
    g.fillStyle = "#2a1a10"; g.fillRect(cx - 14, by + 128, 28, 5);
    // ghostly sepia + scratches + flash glare
    g.fillStyle = "rgba(90,60,20,0.28)"; g.fillRect(bx, by, bw, bh);
    const vg = g.createRadialGradient(128, 160, 40, 128, 160, 170);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.6)");
    g.fillStyle = vg; g.fillRect(bx, by, bw, bh);
    g.strokeStyle = "rgba(255,255,240,0.25)";
    for (let i = 0; i < 8; i++) { const x = bx + r() * bw; g.beginPath(); g.moveTo(x, by); g.lineTo(x + r() * 10 - 5, by + bh); g.stroke(); }
    if (variant === 0) { // the one behind the mirror-wall: red marker circle
      g.strokeStyle = "rgba(170,10,10,0.85)"; g.lineWidth = 5; g.beginPath(); g.ellipse(cx, by + 105, 62, 70, 0, 0, Math.PI * 2); g.stroke();
    }
    speckle(g, r, 256, 320, 1400, 0.3);
  });
