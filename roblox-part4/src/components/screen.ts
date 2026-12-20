import { mulberry32, noise1 } from "../lib/time";
import type { ScreenMode } from "../scenes/types";

export const SCREEN_W = 1024;
export const SCREEN_H = 640;

const FONT = "'Inter', 'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";
const MONO = "'DejaVu Sans Mono', 'Liberation Mono', monospace";

const avatar = (g: CanvasRenderingContext2D, x: number, y: number, s: number, dark = false) => {
  g.fillStyle = dark ? "#3a1010" : "#2b3a4a";
  g.fillRect(x, y, s, s);
  g.fillStyle = "#e8b98d";
  g.fillRect(x + s * 0.22, y + s * 0.18, s * 0.56, s * 0.5);
  g.fillStyle = "#5b3519";
  g.fillRect(x + s * 0.18, y + s * 0.12, s * 0.64, s * 0.16);
  g.fillStyle = "#151517";
  g.fillRect(x + s * 0.12, y + s * 0.72, s * 0.76, s * 0.28);
  g.fillStyle = "#222";
  g.fillRect(x + s * 0.34, y + s * 0.36, s * 0.08, s * 0.1);
  g.fillRect(x + s * 0.58, y + s * 0.36, s * 0.08, s * 0.1);
};

const scan = (g: CanvasRenderingContext2D, t: number) => {
  g.fillStyle = "rgba(0,0,0,0.18)";
  for (let y = 0; y < SCREEN_H; y += 4) g.fillRect(0, y, SCREEN_W, 2);
  const band = ((t * 120) % (SCREEN_H + 200)) - 100;
  const gr = g.createLinearGradient(0, band - 60, 0, band + 60);
  gr.addColorStop(0, "rgba(255,255,255,0)");
  gr.addColorStop(0.5, "rgba(255,255,255,0.05)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, band - 60, SCREEN_W, 120);
  const v = g.createRadialGradient(SCREEN_W / 2, SCREEN_H / 2, 200, SCREEN_W / 2, SCREEN_H / 2, 640);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.55)");
  g.fillStyle = v;
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);
};

const row = (g: CanvasRenderingContext2D, y: number, name: string, sub: string, hot: number, dark = false) => {
  g.fillStyle = hot > 0 ? `rgba(150,20,20,${0.35 + 0.35 * hot})` : "rgba(255,255,255,0.06)";
  g.fillRect(60, y, SCREEN_W - 120, 104);
  if (hot > 0) {
    g.strokeStyle = `rgba(255,70,70,${0.6 + 0.4 * hot})`;
    g.lineWidth = 4;
    g.strokeRect(60, y, SCREEN_W - 120, 104);
  }
  avatar(g, 78, y + 12, 80, dark);
  g.fillStyle = "#fff";
  g.font = `bold 46px ${FONT}`;
  g.fillText(name, 186, y + 56);
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.font = `26px ${FONT}`;
  g.fillText(sub, 186, y + 90);
  g.fillStyle = "#3bd16f";
  g.beginPath(); g.arc(SCREEN_W - 110, y + 52, 12, 0, Math.PI * 2); g.fill();
};

const chatLine = (g: CanvasRenderingContext2D, y: number, who: string, whoColor: string, text: string, size = 30, textColor = "#e6ecf5") => {
  g.font = `bold ${size}px ${FONT}`;
  g.fillStyle = whoColor;
  g.fillText(who, 70, y);
  const wx = g.measureText(who).width;
  g.fillStyle = textColor;
  g.fillText(text, 70 + wx + 12, y);
  return wx;
};

/** Part 2: the in-game chat window (idle → new message → sender revealed). */
const drawChat = (g: CanvasRenderingContext2D, mode: ScreenMode, t: number) => {
  g.fillStyle = "#0b0f16";
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);
  g.fillStyle = "#121a26";
  g.fillRect(0, 0, SCREEN_W, 92);
  g.fillStyle = "#fff";
  g.font = `bold 38px ${FONT}`;
  g.fillText("CHAT", 60, 60);
  g.fillStyle = "rgba(255,255,255,0.5)";
  g.font = `24px ${FONT}`;
  g.fillText("“Welcome Home” · 00:04 AM", 200, 58);
  g.fillStyle = "#ffd23a";
  g.font = `bold 26px ${FONT}`;
  g.fillText("PLAYERS 2/2", SCREEN_W - 230, 58);
  // history
  g.globalAlpha = 0.55;
  chatLine(g, 160, "[SERVER]", "#8fa4bf", "Alex joined the game.", 26);
  chatLine(g, 205, "[SERVER]", "#8fa4bf", "Alex joined the game.", 26);
  chatLine(g, 250, "[SERVER]", "#8fa4bf", "Rule 1: never open the front door after midnight.", 26);
  g.globalAlpha = 1;
  if (mode === "chat") {
    // idle: blinking cursor in the input box
    g.fillStyle = "rgba(255,255,255,0.08)";
    g.fillRect(50, SCREEN_H - 100, SCREEN_W - 100, 62);
    g.fillStyle = "rgba(255,255,255,0.4)";
    g.font = `26px ${FONT}`;
    g.fillText("Click here or press / to chat", 72, SCREEN_H - 60);
    return;
  }
  // the new message (big), sender hidden until "sender"
  const k = Math.min(1, t / 0.25);
  const jx = t < 0.4 ? noise1(t * 50, 3) * 16 : 0;
  g.globalAlpha = k;
  g.fillStyle = "rgba(200,30,40,0.18)";
  g.fillRect(40, 300, SCREEN_W - 80, 200);
  g.strokeStyle = "rgba(255,70,80,0.8)";
  g.lineWidth = 3;
  g.strokeRect(40, 300, SCREEN_W - 80, 200);
  const reveal = mode === "sender" ? Math.min(1, t / 0.5) : 0;
  const masked = mode === "msg" || (reveal < 1 && Math.floor(t * 18) % 2 === 0);
  const name = masked ? "▒▒▒▒:" : "Alex:";
  g.font = `bold 40px ${FONT}`;
  g.fillStyle = masked ? "#ff6a6a" : "#00e5ff";
  g.fillText(name, 70 + jx, 355);
  const nw = g.measureText(name).width;
  if (mode === "sender" && !masked) {
    g.strokeStyle = "#00e5ff";
    g.lineWidth = 4;
    g.strokeRect(60, 318, nw + 22, 50);
  }
  g.fillStyle = "#ffffff";
  g.font = `bold 62px ${FONT}`;
  g.fillText("WHY ARE YOU", 70 + jx, 430);
  g.fillText("STILL INSIDE?", 70 - jx, 488);
  g.globalAlpha = 1;
  if (mode === "sender") {
    // profile card: identical to Alex's own
    const c = Math.min(1, Math.max(0, (t - 0.5) / 0.3));
    g.globalAlpha = c;
    g.fillStyle = "#101824";
    g.fillRect(SCREEN_W - 470, 110, 420, 176);
    g.strokeStyle = "#8000ff";
    g.lineWidth = 4;
    g.strokeRect(SCREEN_W - 470, 110, 420, 176);
    avatar(g, SCREEN_W - 450, 130, 100);
    g.fillStyle = "#fff";
    g.font = `bold 44px ${FONT}`;
    g.fillText("Alex", SCREEN_W - 330, 175);
    g.fillStyle = "#b266ff";
    g.font = `bold 24px ${FONT}`;
    g.fillText("USER ID #0003", SCREEN_W - 330, 210);
    g.fillStyle = "#ff6a6a";
    g.fillText("⚠ SAME AS YOU", SCREEN_W - 330, 250);
    g.globalAlpha = 1;
  }
};

/** Part 2: small front-door camera panel by the door (live feed, empty porch). */
export const drawCamPanel = (g: CanvasRenderingContext2D, on: number, t: number) => {
  const W = g.canvas.width, H = g.canvas.height;
  g.fillStyle = "#020304";
  g.fillRect(0, 0, W, H);
  if (on <= 0.05) return;
  g.globalAlpha = on;
  // stylised greyscale porch: floor, door frame edges, steps, lamp glow
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2a3330"); bg.addColorStop(1, "#141a18");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = "#38423e"; g.beginPath(); g.moveTo(0, H); g.lineTo(W * 0.18, H * 0.52); g.lineTo(W * 0.82, H * 0.52); g.lineTo(W, H); g.fill();
  g.fillStyle = "#4a5652"; g.fillRect(W * 0.3, H * 0.6, W * 0.4, H * 0.06);
  g.fillStyle = "rgba(220,240,220,0.35)"; g.beginPath(); g.arc(W * 0.86, H * 0.2, 26, 0, Math.PI * 2); g.fill();
  const r = mulberry32(Math.floor(t * 15) + 3);
  for (let i = 0; i < 500; i++) { const v = Math.floor(r() * 90); g.fillStyle = `rgba(${v},${v + 10},${v},0.35)`; g.fillRect(r() * W, r() * H, 3, 2); }
  g.fillStyle = "#ff3b3b"; if (Math.floor(t * 2) % 2) { g.beginPath(); g.arc(30, 30, 10, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#e8f0e8"; g.font = `bold 22px ${MONO}`; g.fillText("CAM 01 · FRONT DOOR", 50, 38);
  g.font = `20px ${MONO}`; g.fillText("00:04 AM  LIVE", W - 190, H - 18);
  g.globalAlpha = 1;
};

/** Fictional in-game server browser rendered on Alex's monitor. */
export const drawScreen = (g: CanvasRenderingContext2D, mode: ScreenMode, t: number) => {
  g.save();
  g.fillStyle = "#05070a";
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);
  if (mode === "off") { g.restore(); return; }
  if (mode === "flicker") {
    // a burst of static, then the chat comes back
    const r = mulberry32(Math.floor(t * 30) + 7);
    for (let i = 0; i < 1600; i++) {
      const v = Math.floor(r() * 255);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * SCREEN_W, r() * SCREEN_H, 7, 3);
    }
    scan(g, t);
    g.restore();
    return;
  }
  if (mode === "chat" || mode === "msg" || mode === "sender") {
    drawChat(g, mode, t);
    scan(g, t);
    g.restore();
    return;
  }
  if (mode === "boot") {
    // static noise burst, then a black screen with a blinking cursor
    if (t < 0.7) {
      const r = mulberry32(Math.floor(t * 30) + 11);
      for (let i = 0; i < 1400; i++) {
        const v = Math.floor(r() * 255);
        g.fillStyle = `rgb(${v},${v},${v})`;
        g.fillRect(r() * SCREEN_W, r() * SCREEN_H, 6, 3);
      }
    } else {
      g.fillStyle = "#0a0d12";
      g.fillRect(0, 0, SCREEN_W, SCREEN_H);
      g.fillStyle = "#8a96a8";
      g.font = `30px ${MONO}`;
      g.fillText("> reconnecting to server…", 70, 300);
      if (Math.floor(t * 3) % 2) g.fillRect(500, 278, 18, 30);
    }
    scan(g, t);
    g.restore();
    return;
  }
  // header
  g.fillStyle = "#0d1218";
  g.fillRect(0, 0, SCREEN_W, SCREEN_H);
  g.fillStyle = "#141c26";
  g.fillRect(0, 0, SCREEN_W, 110);
  g.fillStyle = "#fff";
  g.font = `bold 44px ${FONT}`;
  g.fillText("SERVER LIST", 60, 70);
  g.fillStyle = "rgba(255,255,255,0.5)";
  g.font = `26px ${FONT}`;
  g.fillText("“Welcome Home” · 03:00 AM", 420, 68);
  const count = mode === "joined" ? "PLAYERS 2/2" : "PLAYERS 2/2";
  g.fillStyle = "#ffd23a";
  g.font = `bold 30px ${FONT}`;
  g.fillText(count, SCREEN_W - 250, 68);

  if (mode === "list" || mode === "dup" || mode === "warn") {
    row(g, 150, "Alex", "you · joined 03:00", 0);
    const reveal = mode === "list" ? 0 : Math.min(1, t / 0.6);
    const masked = "▒▒▒▒";
    const name = mode === "list" ? masked : t < 0.5 && Math.floor(t * 20) % 2 ? masked : "Alex";
    const blink = mode === "dup" ? 0.5 + 0.5 * Math.sin(t * 7) : mode === "warn" ? 0.6 : 0;
    row(g, 280, name, mode === "list" ? "online · joined ??:??" : "online · joined 00:00", reveal > 0 ? blink : 0, true);
    if (mode !== "list") {
      g.fillStyle = "#ff5a5a";
      g.font = `bold 28px ${FONT}`;
      g.fillText("⚠ DUPLICATE USERNAME", 70, 440);
    }
  }
  if (mode === "warn") {
    const k = Math.min(1, t / 0.25);
    g.fillStyle = `rgba(90,0,0,${0.82 * k})`;
    g.fillRect(0, 0, SCREEN_W, SCREEN_H);
    const jx = t < 0.6 ? noise1(t * 40, 1) * 24 : noise1(t * 3, 2) * 3;
    g.textAlign = "center";
    g.fillStyle = "#ffecec";
    g.font = `bold 40px ${FONT}`;
    g.fillText("SYSTEM MESSAGE", SCREEN_W / 2 + jx, 190);
    g.font = `bold 92px ${FONT}`;
    g.fillStyle = "rgba(0,255,255,0.35)";
    g.fillText("DON'T TRUST", SCREEN_W / 2 + jx - 6, 330);
    g.fillStyle = "rgba(255,0,0,0.6)";
    g.fillText("DON'T TRUST", SCREEN_W / 2 + jx + 6, 330);
    g.fillStyle = "#fff";
    g.fillText("DON'T TRUST", SCREEN_W / 2 + jx, 330);
    g.font = `bold 62px ${FONT}`;
    g.fillText("THE PERSON OUTSIDE.", SCREEN_W / 2 - jx * 0.5, 430);
    g.textAlign = "left";
  }
  if (mode === "joined") {
    g.fillStyle = "#06080b";
    g.fillRect(0, 110, SCREEN_W, SCREEN_H - 110);
    const k = Math.min(1, t / 0.3);
    const jx = t < 0.5 ? noise1(t * 40, 5) * 20 : 0;
    g.textAlign = "center";
    g.globalAlpha = k;
    g.fillStyle = "#ff4a4a";
    g.font = `bold 34px ${FONT}`;
    g.fillText("[ SERVER ]", SCREEN_W / 2 + jx, 250);
    g.fillStyle = "#ffffff";
    g.font = `bold 96px ${FONT}`;
    g.fillText("PLAYER 2", SCREEN_W / 2 + jx, 372);
    g.font = `bold 50px ${FONT}`;
    g.fillText("HAS JOINED THE SERVER.", SCREEN_W / 2 - jx, 452);
    g.globalAlpha = 1;
    g.textAlign = "left";
  }
  scan(g, t);
  g.restore();
};
