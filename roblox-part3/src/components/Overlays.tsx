import { cue, easeOut, mulberry32, noise1, ramp, window4 } from "../lib/time";
import { ln } from "../scenes/lines";

const UI = "Inter, sans-serif";
const MONO = "'DejaVu Sans Mono', 'Liberation Mono', monospace";
// VYRNØX palette
const PURPLE = "#8000FF";
const CYAN = "#00E5FF";
const MAGENTA = "#FF00D4";

/** 0–4.8 s: "PART 3" tag over the cold open. */
export const PartTag: React.FC<{ t: number }> = ({ t }) => {
  const vis = window4(t, 0.1, 0.35, 4.4, 4.8);
  if (vis <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ background: "rgba(8,8,23,0.72)", border: `3px solid ${PURPLE}`, padding: "12px 30px", fontSize: 34, fontWeight: 900, letterSpacing: 8, color: "#fff", boxShadow: `0 0 30px ${PURPLE}88` }}>
        ONLY ONE RULE… <span style={{ color: CYAN }}>PART 3</span>
      </div>
    </div>
  );
};

/** Scene 4: the house rule, typed on as he reads it — it is already 12:07. */
export const RuleCard: React.FC<{ t: number }> = ({ t }) => {
  const m = cue("s4_rule");
  const end = 27.6;
  const vis = window4(t, m, m + 0.25, end, end + 0.35);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, m, m + 0.35));
  const glitch = t - m < 0.3 ? noise1(t * 60, 4) * 24 : 0;
  const text = "NEVER OPEN THE FRONT DOOR AFTER MIDNIGHT.";
  const chars = Math.floor(text.length * ramp(t, m + 0.15, ln("4_1").end));
  const clockOn = ramp(t, ln("4_1").end + 0.1, ln("4_1").end + 0.35);
  const blink = Math.floor(t * 3) % 2;
  return (
    <div style={{ position: "absolute", top: 300 + Math.sin(t * 1.6) * 6, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: vis, fontFamily: UI }}>
      <div style={{ transform: `translateX(${glitch}px) scale(${0.86 + 0.14 * k})`, background: "rgba(8,8,23,0.88)", border: `4px solid ${MAGENTA}`, borderRadius: 20, padding: "28px 40px", boxShadow: `0 0 60px ${MAGENTA}77, inset 0 0 30px ${PURPLE}55`, textAlign: "center" }}>
        <div style={{ color: CYAN, fontSize: 38, fontWeight: 900, letterSpacing: 6, marginBottom: 12 }}>⚠ RULE #1</div>
        <div style={{ color: "#fff", fontSize: 68, fontWeight: 900, lineHeight: 1.08, minHeight: 220 }}>
          {text.slice(0, chars)}
          <span style={{ opacity: chars < text.length ? 1 : 0 }}>▌</span>
        </div>
      </div>
      <div style={{ opacity: clockOn, display: "flex", alignItems: "center", gap: 18, background: "rgba(8,8,23,0.8)", border: "3px solid #ff3355", padding: "10px 26px", fontFamily: MONO, fontSize: 44, fontWeight: 800, color: "#fff" }}>
        <span style={{ color: "#ff3355", opacity: blink ? 1 : 0.35 }}>●</span> 12:07 AM
      </div>
    </div>
  );
};

/** Scene 7: the server chat — he has "left the game", and a nameless player is here instead. */
export const ServerChat: React.FC<{ t: number }> = ({ t }) => {
  const a = cue("s7_left"), n = cue("s7_name");
  const vis = window4(t, a - 0.05, a + 0.2, 51.7, 52.0);
  if (vis <= 0) return null;
  const pop = (s: number) => easeOut(ramp(t, s, s + 0.3));
  const row = (s: number, children: React.ReactNode, dim = false) => (
    <div style={{ opacity: dim ? 0.45 : pop(s), transform: `translateY(${(1 - (dim ? 1 : pop(s))) * 24}px)`, fontSize: 40, fontWeight: 800, color: "#fff", lineHeight: 1.25, textShadow: "0 2px 6px #000" }}>{children}</div>
  );
  const jx = t - a < 0.3 ? noise1(t * 60, 3) * 16 : 0;
  return (
    <div style={{ position: "absolute", top: 210, left: 60, right: 60, opacity: vis, fontFamily: UI, transform: `translateX(${jx}px)` }}>
      <div style={{ background: "rgba(8,8,23,0.82)", border: `3px solid ${PURPLE}`, borderRadius: 16, boxShadow: `0 0 40px ${PURPLE}55`, overflow: "hidden" }}>
        <div style={{ background: "rgba(128,0,255,0.35)", padding: "12px 26px", color: "#fff", fontSize: 28, fontWeight: 900, letterSpacing: 4, display: "flex", justifyContent: "space-between" }}>
          <span>💬 CHAT</span><span style={{ color: CYAN }}>12:09 AM</span>
        </div>
        <div style={{ padding: "18px 28px 24px", display: "flex", flexDirection: "column", gap: 8 }}>
          {row(0, <><span style={{ color: CYAN }}>[SERVER]:</span> Rule #1: Never open the front door after midnight.</>, true)}
          {row(a, <><span style={{ color: CYAN }}>[SERVER]:</span> <span style={{ color: MAGENTA }}>Alex</span> has left the game.</>)}
          {row(n + 0.6, <><span style={{ color: CYAN }}>[SERVER]:</span> <span style={{ color: "#ff6a8a", fontFamily: "'DejaVu Sans', sans-serif" }}>▒▒▒▒</span> joined the game.</>)}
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

/** Final card over black: Part 4 tease. */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue("black") + 0.1, cue("black") + 0.35);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: UI, opacity: k }}>
      <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: 14, color: CYAN, textShadow: `0 0 24px ${CYAN}` }}>PART 4 SOON</div>
    </div>
  );
};

/** Colour grade, vignette, grain, glitches, flashes and the final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const hits = [cue("s2_step") + 0.25, cue("s3_off1"), cue("s3_off2"), cue("s3_off3"), cue("s4_hit"), cue("s4_rule"), cue("s6_slam"), cue("s7_left"), cue("s7_name")];
  const glitch = hits.reduce((m, f) => Math.max(m, t >= f && t < f + 0.3 ? 1 - (t - f) / 0.3 : 0), 0);
  const flash = [cue("s6_slam")].reduce((m, f) => Math.max(m, t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0);
  const red = 0;
  const dips = [12, 44].reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(t - s) / 0.1)), 0);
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
