import { mulberry32, noise1 } from "../lib/time";

export type HoloMode = "idle" | "wave" | "quiz" | "score" | "off" | "glitch";
export type PhoneMode = "off" | "ghost" | "call" | "notif" | "countdown" | "warn" | "nosignal" | "signal" | "poweroff" | "shutdown" | "dead";

const F = "Inter, 'DejaVu Sans', sans-serif";
const CY = "#2ef2ff";
const PU = "#b26bff";

const frame = (g: CanvasRenderingContext2D, w: number, h: number, col: string) => {
  g.strokeStyle = col; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = col;
  for (const [x, y] of [[8, 8], [w - 48, 8], [8, h - 14], [w - 48, h - 14]]) g.fillRect(x, y, 40, 6);
};
const scan = (g: CanvasRenderingContext2D, w: number, h: number, t: number) => {
  g.fillStyle = "rgba(0,0,0,0.22)";
  for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 2);
  const y0 = ((t * 160) % (h + 120)) - 60;
  g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(0, y0, w, 40);
};

/** Main holographic screen above the desk (1024×576, drawn additively). */
export const drawHolo = (g: CanvasRenderingContext2D, mode: HoloMode, t: number, lt: number) => {
  const W = 1024, H = 576;
  g.clearRect(0, 0, W, H);
  if (mode === "off") return;
  g.fillStyle = "rgba(10,20,40,0.55)"; g.fillRect(0, 0, W, H);
  const col = mode === "glitch" ? "#ff3d6a" : mode === "wave" ? CY : PU;
  frame(g, W, H, col);
  g.textAlign = "left";
  if (mode === "idle") {
    g.fillStyle = "#fff"; g.font = `900 120px ${F}`; g.fillText("21:47", 60, 200);
    g.fillStyle = CY; g.font = `700 34px ${F}`; g.fillText("VYRNØX OS  ·  ROOM 2B  ·  22°C", 64, 260);
    for (let i = 0; i < 40; i++) { const v = 0.3 + 0.7 * Math.abs(noise1(t * 2 + i * 0.4, 2)); g.fillStyle = i % 2 ? CY : PU; g.fillRect(64 + i * 22, 480 - v * 160, 12, v * 160); }
  } else if (mode === "wave" || mode === "glitch") {
    g.fillStyle = col; g.font = `900 40px ${F}`;
    g.fillText(mode === "glitch" ? "⚠ UNKNOWN SOURCE" : "◉ TEMPORAL AUDIO DETECTED", 60, 90);
    g.fillStyle = "#fff"; g.font = `900 110px ${F}`; g.fillText("+10.0s", 60, 220);
    g.strokeStyle = col; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x < W - 120; x += 4) {
      const env = Math.exp(-Math.pow((x / (W - 120) - 0.5) * 3, 2));
      const y = 400 + Math.sin(x * 0.09 + t * 14) * 90 * env * (0.6 + 0.4 * noise1(x * 0.05 + t * 6, 1));
      x === 0 ? g.moveTo(60 + x, y) : g.lineTo(60 + x, y);
    }
    g.stroke();
  } else if (mode === "quiz") {
    g.fillStyle = PU; g.font = `900 42px ${F}`; g.fillText("POP QUIZ · Q7", 60, 90);
    const q = lt > 0.55;
    g.fillStyle = "#fff"; g.font = `900 92px ${F}`; g.fillText(q ? "17 × 23 = ?" : "· · ·", 60, 250);
    g.fillStyle = "rgba(255,255,255,0.1)"; g.fillRect(60, 320, 520, 130);
    g.fillStyle = CY; g.font = `900 96px ${F}`; g.fillText("391".slice(0, Math.max(0, Math.min(3, Math.floor(lt * 9)))), 90, 420);
    if (lt > 1.05) { g.fillStyle = "#4dff9a"; g.font = `900 64px ${F}`; g.fillText("✓ CORRECT", 620, 410); }
    g.fillStyle = "rgba(255,255,255,0.6)"; g.font = `700 30px ${F}`; g.fillText(`answered ${q ? "0.5 s before the question" : "…"}`, 64, 520);
  } else if (mode === "score") {
    g.fillStyle = CY; g.font = `900 44px ${F}`; g.fillText("PREDICTIONS TODAY", 60, 100);
    const n = Math.min(147, Math.floor(lt * 120));
    g.fillStyle = "#fff"; g.font = `900 170px ${F}`; g.fillText(`${n}/147`, 56, 290);
    g.fillStyle = "#4dff9a"; g.font = `900 60px ${F}`; g.fillText("ACCURACY 100%", 60, 400);
    g.fillStyle = PU; g.fillRect(60, 450, (W - 120) * (n / 147), 30);
  }
  if (mode === "glitch") {
    const r = mulberry32(Math.floor(t * 30));
    for (let i = 0; i < 8; i++) { const y = r() * H; g.drawImage(g.canvas, 0, y, W, 14, (r() - 0.5) * 60, y, W, 14); }
  }
  scan(g, W, H, t);
};

/** Side panels: little graphs. */
export const drawSide = (g: CanvasRenderingContext2D, t: number, seed: number, col: string) => {
  const W = 512, H = 640;
  g.clearRect(0, 0, W, H);
  g.fillStyle = "rgba(10,20,40,0.5)"; g.fillRect(0, 0, W, H);
  frame(g, W, H, col);
  g.fillStyle = col; g.font = `900 34px ${F}`; g.fillText(seed === 1 ? "SIGNAL" : "SYS", 40, 70);
  g.strokeStyle = col; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x < 430; x += 6) { const y = 220 + noise1(x * 0.03 + t * (seed + 1), seed) * 90; x ? g.lineTo(40 + x, y) : g.moveTo(40, y); }
  g.stroke();
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(40, 360 + i * 30, 120 + 300 * Math.abs(noise1(t * 0.7 + i, seed + 4)), 12); }
  scan(g, W, H, t);
};

/** Phone screen (360×740). */
/** Signal bars (0..4 lit) in the classic staircase. */
const bars = (g: CanvasRenderingContext2D, x: number, y: number, n: number, col: string, s = 1) => {
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i < n ? col : "rgba(255,255,255,0.16)";
    g.fillRect(x + i * 22 * s, y - (14 + i * 14) * s, 15 * s, (14 + i * 14) * s);
  }
};

export const drawPhone = (g: CanvasRenderingContext2D, mode: PhoneMode, t: number, lt: number, val = 0) => {
  const W = 360, H = 740;
  g.fillStyle = "#020205"; g.fillRect(0, 0, W, H);
  if (mode === "shutdown") {
    // CRT-style switch-off: the picture collapses into a line, then a dot, then nothing
    const k = Math.min(1, lt / 0.32);
    if (k < 1) {
      const h = Math.max(3, H * Math.pow(1 - k, 3));
      const w = k < 0.75 ? W : W * (1 - (k - 0.75) / 0.25);
      g.fillStyle = `rgba(220,240,255,${0.95 - 0.4 * k})`;
      g.fillRect((W - w) / 2, (H - h) / 2, w, h);
    } else if (lt < 0.55) {
      const r = 10 * (1 - (lt - 0.32) / 0.23);
      g.fillStyle = "rgba(220,240,255,0.9)"; g.beginPath(); g.arc(W / 2, H / 2, Math.max(0, r), 0, Math.PI * 2); g.fill();
    }
    return;
  }
  if (mode === "off" || mode === "ghost" || mode === "dead") {
    // dark glass with a faint reflection streak
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "rgba(255,255,255,0.06)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0.03)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    return;
  }
  g.textAlign = "center";
  if (mode === "call") {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#2a0f4a"); bg.addColorStop(1, "#06222c");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.7)"; g.font = `700 24px ${F}`; g.fillText("incoming call", W / 2, 120);
    g.fillStyle = "#fff"; g.font = `900 62px ${F}`; g.fillText("MOM 💜", W / 2, 200);
    const p = 1 + 0.12 * Math.sin(lt * 10);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.arc(W / 2, 360, 80 * p, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e8b98d"; g.fillRect(W / 2 - 45, 315, 90, 90);
    g.fillStyle = "#ff3d6a"; g.beginPath(); g.arc(90, 620, 42, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#3dff8a"; g.beginPath(); g.arc(W - 90, 620 - Math.abs(Math.sin(lt * 8)) * 14, 42, 0, Math.PI * 2); g.fill();
  } else if (mode === "notif") {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#160a2a"); bg.addColorStop(1, "#04141c");
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = "#fff"; g.font = `900 96px ${F}`; g.fillText("21:48", W / 2, 190);
    const k = Math.min(1, Math.max(0, (lt - 0.6) / 0.25));
    g.globalAlpha = k;
    g.fillStyle = "rgba(255,255,255,0.92)"; g.beginPath(); g.roundRect(20, 260 - (1 - k) * 40, W - 40, 130, 22); g.fill();
    g.fillStyle = "#6b2bd9"; g.textAlign = "left"; g.font = `900 22px ${F}`; g.fillText("BLOCKCHAT · now", 40, 300 - (1 - k) * 40);
    g.fillStyle = "#111"; g.font = `800 26px ${F}`; g.fillText("Jay: bro how did u", 40, 340 - (1 - k) * 40); g.fillText("know the quiz answer", 40, 372 - (1 - k) * 40);
    g.globalAlpha = 1;
  } else if (mode === "nosignal") {
    g.fillStyle = "#06030a"; g.fillRect(0, 0, W, H);
    let sd = Math.floor(lt * 30) * 9301 + 49297; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 220; i++) { const v = rnd() * 60; g.fillStyle = `rgba(${v + 40},${v + 30},${v + 60},0.5)`; g.fillRect(rnd() * W, rnd() * H, 3, 2); }
    g.fillStyle = "rgba(255,255,255,0.55)"; g.font = `800 24px ${F}`; g.fillText("FUTURE AUDIO", W / 2, 150);
    g.strokeStyle = "#ff3d6a"; g.lineWidth = 10;
    for (let i = 0; i < 4; i++) { g.globalAlpha = i < 1 ? 0.9 : 0.18; g.beginPath(); g.arc(W / 2, 330, 40 + i * 32, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    g.globalAlpha = 1;
    g.beginPath(); g.moveTo(W / 2 - 90, 250); g.lineTo(W / 2 + 90, 400); g.stroke();
    g.fillStyle = "#ff3d6a"; g.font = `900 52px ${F}`; g.fillText("NO SIGNAL", W / 2, 500);
    g.fillStyle = "rgba(255,255,255,0.6)"; g.font = `800 26px ${F}`; g.fillText("+0.0s", W / 2, 550);
  } else if (mode === "signal") {
    // the future comes back: one bar, then more as the Static closes in. val = 0..1 signal strength
    g.fillStyle = "#06030c"; g.fillRect(0, 0, W, H);
    const n = Math.max(1, Math.ceil(val * 4 - 1e-6));
    const col = n >= 3 ? "#ff3d6a" : "#2ef2ff";
    g.fillStyle = "rgba(255,255,255,0.6)"; g.font = `800 24px ${F}`; g.fillText("FUTURE AUDIO", W / 2, 120);
    bars(g, W / 2 - 40, 270, n, col, 1.15);
    g.fillStyle = col; g.font = `900 64px ${F}`; g.fillText("+10.0s", W / 2, 370);
    // live waveform of the voice
    g.strokeStyle = col; g.lineWidth = 5; g.beginPath();
    for (let x = 0; x <= 300; x += 6) {
      const a = (0.35 + 0.65 * Math.abs(Math.sin(lt * 3.1 + x * 0.01))) * Math.sin(x * 0.21 + lt * 18) * Math.sin(x * 0.047 + lt * 5);
      const y = 480 + a * 52;
      if (x) g.lineTo(30 + x, y); else g.moveTo(30 + x, y);
    }
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.75)"; g.font = `800 26px ${F}`; g.fillText(n >= 3 ? "SIGNAL RISING" : "VOICE INCOMING", W / 2, 600);
    if (Math.floor(lt * 2) % 2 === 0) { g.fillStyle = col; g.beginPath(); g.arc(W / 2 - 120, 592, 8, 0, Math.PI * 2); g.fill(); }
  } else if (mode === "poweroff") {
    // "slide to power off": val = 0..1 slider position; the screen tears as the Static gets close
    g.fillStyle = "#07040e"; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(255,255,255,0.55)"; g.font = `800 22px ${F}`; g.fillText("FUTURE AUDIO", W / 2, 70);
    bars(g, W / 2 - 38, 150, 4, "#ff3d6a", 1);
    g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.roundRect(30, 300, W - 60, 92, 46); g.fill();
    g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 2; g.stroke();
    const kx = 30 + 46 + val * (W - 60 - 92);
    g.globalAlpha = 1 - val; g.fillStyle = "rgba(255,255,255,0.8)"; g.font = `800 25px ${F}`; g.fillText("slide to power off", W / 2 + 34, 355); g.globalAlpha = 1;
    g.fillStyle = "#fff"; g.beginPath(); g.arc(kx, 346, 38, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#ff3d6a"; g.lineWidth = 6; g.beginPath(); g.arc(kx, 346, 16, -Math.PI / 2 + 0.6, -Math.PI / 2 - 0.6 + Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(kx, 322); g.lineTo(kx, 344); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)"; g.font = `800 24px ${F}`; g.fillText("you'll never hear", W / 2, 520); g.fillText("the future again", W / 2, 552);
    let sd = Math.floor(t * 15) * 7919 + 13; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,${60 + rnd() * 120},${90 + rnd() * 120},${0.12 + rnd() * 0.25})`; g.fillRect(0, rnd() * H, W, 3 + rnd() * 14); }
  } else if (mode === "countdown" || mode === "warn") {
    g.fillStyle = "#050208"; g.fillRect(0, 0, W, H);
    const left = Math.max(0, 10 - Math.floor(lt));
    const frac = lt % 1;
    g.strokeStyle = "rgba(178,107,255,0.25)"; g.lineWidth = 16; g.beginPath(); g.arc(W / 2, 330, 130, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = mode === "warn" ? "#ff3d6a" : "#2ef2ff"; g.beginPath(); g.arc(W / 2, 330, 130, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (10 - lt)) / 10); g.stroke();
    g.fillStyle = "#fff"; g.font = `900 ${150 + (1 - frac) * 30}px ${F}`; g.fillText(String(left), W / 2, 385);
    g.fillStyle = "rgba(255,255,255,0.6)"; g.font = `800 26px ${F}`; g.fillText("UNKNOWN · 00:0" + Math.min(9, left), W / 2, 120);
    if (mode === "warn") {
      g.fillStyle = "#ff3d6a"; g.font = `900 40px ${F}`; g.fillText("DON'T TURN", W / 2, 560); g.fillText("AROUND", W / 2, 610);
    }
  }
};
