import { make } from "./textures";

/** Procedural textures for the VYRNØX bedroom (no remote assets). */
export const techWall = () =>
  make("techwall", 512, 512, (g, r) => {
    g.fillStyle = "#15131c"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 256) {
      const b = 20 + r() * 6;
      g.fillStyle = `rgb(${b},${b - 2},${b + 8})`; g.fillRect(x + 3, y + 3, 250, 122);
      g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, 250, 122);
      g.strokeStyle = "rgba(160,140,255,0.06)"; g.lineWidth = 1; g.strokeRect(x + 8, y + 8, 240, 112);
    }
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.03})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  }, [2, 2]);

export const floorTiles = () =>
  make("floortiles", 512, 512, (g, r) => {
    g.fillStyle = "#101016"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 128) for (let x = 0; x < 512; x += 128) {
      const b = 14 + r() * 8;
      g.fillStyle = `rgb(${b},${b},${b + 6})`; g.fillRect(x + 2, y + 2, 124, 124);
    }
    g.strokeStyle = "rgba(120,90,255,0.12)"; g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.025})`; g.fillRect(r() * 512, r() * 512, 1, 1); }
  }, [4, 4]);

export const city = () =>
  make("city", 1024, 512, (g, r) => {
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, "#07051a"); sky.addColorStop(0.6, "#2a0f4a"); sky.addColorStop(1, "#0a2a3a");
    g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
    for (let layer = 0; layer < 3; layer++) {
      let x = -20;
      while (x < 1024) {
        const w = 40 + r() * 90, h = 120 + r() * 300 - layer * 70;
        const shade = 10 + layer * 8;
        g.fillStyle = `rgb(${shade},${shade - 2},${shade + 14})`; g.fillRect(x, 512 - h, w, h);
        for (let wy = 512 - h + 10; wy < 500; wy += 14) for (let wx = x + 6; wx < x + w - 6; wx += 12)
          if (r() > 0.72 - layer * 0.1) { g.fillStyle = r() > 0.5 ? `rgba(80,240,255,${0.35 + r() * 0.5})` : `rgba(190,110,255,${0.35 + r() * 0.5})`; g.fillRect(wx, wy, 6, 7); }
        if (r() > 0.75) { g.fillStyle = r() > 0.5 ? "#ff3dd9" : "#2ef2ff"; g.fillRect(x + 4, 512 - h + 20 + r() * 60, w - 8, 6); }
        x += w + 4;
      }
    }
    g.fillStyle = "rgba(180,120,255,0.12)"; g.fillRect(0, 380, 1024, 132);
  });

export const blanket = () =>
  make("blanket", 256, 256, (g, r) => {
    g.fillStyle = "#2a1a44"; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(46,242,255,0.18)"; g.lineWidth = 3;
    for (let i = -256; i < 512; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke(); }
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.2})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
  }, [2, 2]);

export const poster = (key: string, title: string, a: string, b: string) =>
  make(`poster-${key}`, 256, 384, (g) => {
    const gr = g.createLinearGradient(0, 0, 256, 384); gr.addColorStop(0, a); gr.addColorStop(1, b);
    g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
    g.strokeStyle = "rgba(255,255,255,0.5)"; g.lineWidth = 4;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(128, 170, 20 + i * 16, 0, Math.PI * 2); g.globalAlpha = 1 - i * 0.15; g.stroke(); }
    g.globalAlpha = 1; g.fillStyle = "#fff"; g.font = "900 40px Inter, sans-serif"; g.textAlign = "center"; g.fillText(title, 128, 330);
  });
