import { cue, easeOut, mulberry32, noise1, ramp, window4 } from "../lib/time";
import { ln } from "../scenes/lines";

const UI = "Inter, sans-serif";
const MONO = "'DejaVu Sans Mono', 'Liberation Mono', monospace";
// VYRNØX palette
const MID = "#080817";
const PURPLE = "#8000FF";
const CYAN = "#00E5FF";
const MAGENTA = "#FF00D4";

/** 0–4.8 s: "PART 2" tag over the cold open. */
export const PartTag: React.FC<{ t: number }> = ({ t }) => {
  const vis = window4(t, 0.1, 0.35, 4.4, 4.8);
  if (vis <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ background: "rgba(8,8,23,0.72)", border: `3px solid ${PURPLE}`, padding: "12px 30px", fontSize: 34, fontWeight: 900, letterSpacing: 8, color: "#fff", boxShadow: `0 0 30px ${PURPLE}88` }}>
        ONLY ONE RULE… <span style={{ color: CYAN }}>PART 2</span>
      </div>
    </div>
  );
};

/** Scene 2: realistic front-door security camera interface over the 3D CCTV shot. */
export const CctvOverlay: React.FC<{ t: number; on: number }> = ({ t, on }) => {
  if (!on) return null;
  const lt = t - cue("s2_feed");
  const sec = 17 + Math.floor(lt);
  const blink = Math.floor(t * 2) % 2;
  const br = (style: React.CSSProperties) => <div style={{ position: "absolute", width: 90, height: 90, borderColor: "rgba(230,255,235,0.85)", borderStyle: "solid", borderWidth: 0, ...style }} />;
  const r = mulberry32(Math.floor(t * 30) + 5);
  const tear = r() > 0.7 ? 40 + r() * 1700 : -100;
  const zoomed = lt > 2.2;
  return (
    <div style={{ position: "absolute", inset: 0, fontFamily: MONO, color: "#e6ffe9" }}>
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 4px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: tear, height: 6, background: "rgba(220,255,230,0.25)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)" }} />
      {br({ top: 150, left: 60, borderTopWidth: 5, borderLeftWidth: 5 })}
      {br({ top: 150, right: 60, borderTopWidth: 5, borderRightWidth: 5 })}
      {br({ bottom: 160, left: 60, borderBottomWidth: 5, borderLeftWidth: 5 })}
      {br({ bottom: 160, right: 60, borderBottomWidth: 5, borderRightWidth: 5 })}
      <div style={{ position: "absolute", top: 180, left: 100, fontSize: 40, fontWeight: 700, display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ width: 26, height: 26, borderRadius: 13, background: "#ff2e2e", opacity: blink ? 1 : 0.25, boxShadow: "0 0 16px #ff2e2e" }} /> REC
      </div>
      <div style={{ position: "absolute", top: 180, right: 100, fontSize: 36, fontWeight: 700, textAlign: "right" }}>CAM 01<br /><span style={{ fontSize: 30, opacity: 0.8 }}>FRONT DOOR</span></div>
      <div style={{ position: "absolute", bottom: 200, left: 100, fontSize: 34, fontWeight: 700 }}>12:04:{String(sec).padStart(2, "0")} AM<br /><span style={{ fontSize: 28, opacity: 0.8 }}>MOTION: NONE</span></div>
      <div style={{ position: "absolute", bottom: 200, right: 100, fontSize: 30, fontWeight: 700, textAlign: "right", opacity: 0.85 }}>{zoomed ? "ZOOM 1.2x" : "ZOOM 1.0x"}<br />IR · NIGHT</div>
      {/* crosshair */}
      <div style={{ position: "absolute", top: 960 - 1, left: 500, width: 80, height: 2, background: "rgba(230,255,235,0.5)" }} />
      <div style={{ position: "absolute", top: 920, left: 540 - 1, width: 2, height: 80, background: "rgba(230,255,235,0.5)" }} />
    </div>
  );
};

const Avatar: React.FC<{ s: number }> = ({ s }) => (
  <div style={{ width: s, height: s, background: "#2b3a4a", position: "relative", border: "3px solid rgba(255,255,255,0.25)" }}>
    <div style={{ position: "absolute", left: s * 0.18, top: s * 0.1, width: s * 0.64, height: s * 0.18, background: "#5b3519" }} />
    <div style={{ position: "absolute", left: s * 0.22, top: s * 0.2, width: s * 0.56, height: s * 0.48, background: "#e8b98d" }} />
    <div style={{ position: "absolute", left: s * 0.34, top: s * 0.36, width: s * 0.08, height: s * 0.1, background: "#222" }} />
    <div style={{ position: "absolute", left: s * 0.58, top: s * 0.36, width: s * 0.08, height: s * 0.1, background: "#222" }} />
    <div style={{ position: "absolute", left: s * 0.12, top: s * 0.72, width: s * 0.76, height: s * 0.28, background: "#151517" }} />
  </div>
);

/** Scenes 4–5: the chat message, as a readable pop-up over the monitor shot. */
export const ChatPopup: React.FC<{ t: number }> = ({ t }) => {
  const m = cue("s4_msg");
  const end = cue("s5_sender");
  const vis = window4(t, m, m + 0.2, end - 0.1, end + 0.05);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, m, m + 0.35));
  const jx = t - m < 0.35 ? noise1(t * 60, 2) * 22 : 0;
  const masked = Math.floor(t * 12) % 2 ? "▒▒▒▒" : "▓▒▓▒";
  return (
    <div style={{ position: "absolute", top: 300, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: vis, fontFamily: UI }}>
      <div style={{ width: 940, transform: `translateX(${jx}px) translateY(${(1 - k) * 40}px)`, background: "rgba(8,8,23,0.9)", border: `4px solid ${MAGENTA}`, borderRadius: 18, boxShadow: `0 0 70px ${MAGENTA}66`, overflow: "hidden" }}>
        <div style={{ background: "rgba(128,0,255,0.35)", padding: "14px 28px", color: "#fff", fontSize: 30, fontWeight: 800, letterSpacing: 4, display: "flex", justifyContent: "space-between" }}>
          <span>💬 CHAT</span><span style={{ color: CYAN }}>00:04 AM</span>
        </div>
        <div style={{ padding: "26px 32px 34px" }}>
          <div style={{ color: "#ff6a8a", fontSize: 44, fontWeight: 900, letterSpacing: 4 }}>{masked}:</div>
          <div style={{ color: "#fff", fontSize: 84, fontWeight: 900, lineHeight: 1.02, marginTop: 6 }}>WHY ARE YOU<br />STILL INSIDE?</div>
        </div>
      </div>
    </div>
  );
};

/** Scene 5: the sender's username — identical to his. */
export const SenderCard: React.FC<{ t: number }> = ({ t }) => {
  const s0 = cue("s5_sender");
  const vis = window4(t, s0, s0 + 0.12, 35.6, 35.95);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, s0, s0 + 0.45));
  const zoom = 1.25 - 0.25 * k + (t - s0) * 0.015;
  const second = easeOut(ramp(t, s0 + 0.9, s0 + 1.3));
  const card = (label: string, col: string, on: number, warn: boolean) => (
    <div style={{ flex: 1, opacity: on, transform: `translateY(${(1 - on) * 30}px)`, background: "rgba(8,8,23,0.92)", border: `4px solid ${col}`, boxShadow: `0 0 40px ${col}66`, padding: "26px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ color: col, fontSize: 30, fontWeight: 900, letterSpacing: 5 }}>{label}</div>
      <Avatar s={150} />
      <div style={{ color: "#fff", fontSize: 78, fontWeight: 900, lineHeight: 1 }}>Alex</div>
      <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 26, fontWeight: 700 }}>USER ID #0003</div>
      {warn && <div style={{ color: MAGENTA, fontSize: 28, fontWeight: 900 }}>⚠ SAME USER</div>}
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 250, left: 50, right: 50, opacity: vis, fontFamily: UI, transform: `scale(${zoom})`, transformOrigin: "50% 30%" }}>
      <div style={{ textAlign: "center", color: "#fff", fontSize: 40, fontWeight: 900, letterSpacing: 6, marginBottom: 18, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>MESSAGE SENT BY</div>
      <div style={{ display: "flex", gap: 24 }}>
        {card("SENDER", MAGENTA, 1, false)}
        {card("YOU", CYAN, second, true)}
      </div>
    </div>
  );
};

/** Scene 6–7: the controls are being pressed by someone else. */
export const InputHud: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  if (k <= 0.01) return null;
  const wDown = Math.floor(t * 5) % 3 !== 2;
  const key = (label: string, on: boolean) => (
    <div style={{ width: 66, height: 66, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 900, color: on ? MID : "#fff", background: on ? CYAN : "rgba(8,8,23,0.65)", border: `4px solid ${on ? CYAN : "rgba(255,255,255,0.35)"}`, boxShadow: on ? `0 0 30px ${CYAN}` : "none" }}>{label}</div>
  );
  const jx = noise1(t * 40, 2) * 6;
  return (
    <div style={{ position: "absolute", top: 165, left: 70, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, opacity: k, fontFamily: UI, background: "rgba(8,8,23,0.55)", padding: "14px 18px", border: `2px solid ${MAGENTA}88` }}>
      <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: 6, color: MAGENTA, transform: `translateX(${jx}px)`, textShadow: `0 0 18px ${MAGENTA}`, WebkitTextStroke: "6px #000", paintOrder: "stroke fill" }}>⚠ CONTROLS LOCKED</div>
      <div style={{ display: "flex", gap: 8, marginLeft: 74 }}>{key("W", wDown)}</div>
      <div style={{ display: "flex", gap: 8 }}>{key("A", false)}{key("S", false)}{key("D", false)}</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: "#fff", letterSpacing: 2 }}>INPUT FROM: <span style={{ color: CYAN }}>Alex</span> <span style={{ color: "#ff6a6a" }}>(NOT YOU)</span></div>
    </div>
  );
};

/** Scene 7: the warning message. */
export const GameMessage: React.FC<{ t: number }> = ({ t }) => {
  const m = cue("s7_msg");
  const end = 51.6;
  const vis = window4(t, m, m + 0.25, end, end + 0.35);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, m, m + 0.35));
  const glitch = t - m < 0.3 ? noise1(t * 60, 4) * 26 : 0;
  const text = "DON'T LET THE OTHER YOU ENTER.";
  const chars = Math.floor(text.length * ramp(t, m + 0.1, ln("7_1").end));
  const float = Math.sin(t * 1.6) * 8;
  return (
    <div style={{ position: "absolute", top: 330 + float, left: 70, right: 70, display: "flex", justifyContent: "center", opacity: vis, fontFamily: UI }}>
      <div style={{ transform: `translateX(${glitch}px) scale(${0.85 + 0.15 * k})`, background: "rgba(8,8,23,0.86)", border: `4px solid ${MAGENTA}`, borderRadius: 20, padding: "30px 44px", boxShadow: `0 0 60px ${MAGENTA}77, inset 0 0 30px ${PURPLE}55`, textAlign: "center" }}>
        <div style={{ color: CYAN, fontSize: 38, fontWeight: 900, letterSpacing: 6, marginBottom: 12 }}>⚠ SYSTEM MESSAGE</div>
        <div style={{ color: "#fff", fontSize: 70, fontWeight: 900, lineHeight: 1.1, minHeight: 154 }}>
          {text.slice(0, chars)}
          <span style={{ opacity: chars < text.length ? 1 : 0 }}>▌</span>
        </div>
      </div>
    </div>
  );
};

/** Subtle channel watermark. */
export const Watermark: React.FC<{ t: number }> = ({ t }) => {
  if (t > cue("black")) return null;
  return (
    <div style={{ position: "absolute", top: 118, right: 70, fontFamily: UI, fontSize: 30, fontWeight: 900, letterSpacing: 8, color: "#fff", opacity: 0.4, textShadow: `0 0 14px ${PURPLE}` }}>
      VYRNØX
    </div>
  );
};

/** Final card over black: Part 3 tease. */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue("black") + 0.1, cue("black") + 0.35);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: UI, opacity: k }}>
      <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 14, color: CYAN, textShadow: `0 0 24px ${CYAN}` }}>PART 3 SOON</div>
    </div>
  );
};

/** Colour grade, vignette, grain, glitches, flashes and the final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const hits = [2.55, cue("s3_flicker"), cue("s4_msg"), cue("s5_sender"), cue("s6_move"), cue("s7_msg")];
  const glitch = hits.reduce((m, f) => Math.max(m, t >= f && t < f + 0.3 ? 1 - (t - f) / 0.3 : 0), 0);
  const flash = [cue("s5_sender")].reduce((m, f) => Math.max(m, t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0);
  const red = t < 2.55 ? 0.08 : 0;
  const dips = [5, 12, 36].reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(t - s) / 0.1)), 0);
  const black = Math.max(t >= cue("black") ? 1 : 0, dips * 0.8);
  const shift = glitch * 16 * (r() - 0.5) * 2;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(4,2,14,0.74) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(128,0,255,0.10), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,229,255,0.07))", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,20,40,${red})`, mixBlendMode: "overlay" }} />
      {glitch > 0 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: `${20 + r() * 50}%`, height: 40 + r() * 120, background: `rgba(0,229,255,${0.2 * glitch})`, transform: `translateX(${shift * 3}px)`, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: `${10 + r() * 70}%`, height: 20 + r() * 60, background: `rgba(128,0,255,${0.26 * glitch})`, transform: `translateX(${-shift * 3}px)`, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: `${r() * 90}%`, height: 10 + r() * 30, background: `rgba(255,0,212,${0.18 * glitch})`, mixBlendMode: "screen" }} />
        </>
      )}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(r() * 1000)} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: `rgba(230,240,255,${flash * 0.4})` }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black }} />
    </>
  );
};
