import { cue, mulberry32, noise1, ramp, window4 } from "../lib/time";
import { SCENE_STARTS } from "../scenes/director";

const UI = "Inter, sans-serif";
const CY = "#2ef2ff";
const PU = "#b26bff";
const MG = "#ff00d4";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px #000`, paintOrder: "stroke fill" as const });

/** 0–7 s: "previously" tag over the recap, then the hook line as he spins. */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const prev = window4(t, 0.15, 0.4, 3.0, 3.35);
  const hook = window4(t, cue("spin") - 0.3, cue("spin") - 0.05, 6.5, 6.95);
  const g = t > cue("spin") - 0.3 && t < cue("spin") ? noise1(t * 70, 5) * 18 : 0;
  return (
    <>
      {prev > 0 && (
        <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: UI, opacity: prev }}>
          <div style={{ border: `3px solid ${PU}`, background: "rgba(8,8,23,0.6)", padding: "12px 30px", fontSize: 40, fontWeight: 900, letterSpacing: 10, color: "#fff", boxShadow: `0 0 30px ${PU}66` }}>
            PREVIOUSLY ON <span style={{ color: CY }}>VYRNØX</span>
          </div>
        </div>
      )}
      {hook > 0 && (
        <div style={{ position: "absolute", top: 220, left: 40, right: 40, textAlign: "center", fontFamily: UI, opacity: hook }}>
          <div style={{ fontSize: 96, fontWeight: 900, color: "#fff", lineHeight: 1.02, transform: `translateX(${g}px)`, textShadow: `${-g * 0.5}px 0 0 ${PU}`, ...stroke(13) }}>HE TURNED</div>
          <div style={{ fontSize: 132, fontWeight: 900, color: CY, lineHeight: 1, textShadow: `0 0 40px ${CY}, ${g * 0.5}px 0 0 ${MG}`, ...stroke(14) }}>AROUND.</div>
        </div>
      )}
    </>
  );
};

const COUNTERS: [number, number, string][] = [
  [cue("glassFuture"), cue("glassReal"), "GLASS BREAKING"],
  [cue("stepsFuture"), cue("stepsReal"), "FOOTSTEPS"],
];

/** "T-minus" HUD: counts the 10 seconds between a sound from the future and the real thing. */
export const FutureTimer: React.FC<{ t: number }> = ({ t }) => {
  const c = COUNTERS.find(([a, b]) => t >= a && t < b + 0.8);
  if (!c) return null;
  const [a, b, label] = c;
  const left = Math.max(0, b - t);
  const done = t >= b;
  const vis = window4(t, a, a + 0.2, b + 0.5, b + 0.8);
  const col = label === "FOOTSTEPS" ? "#ff4a6a" : CY;
  const top = 230;
  const pulse = done ? 1 + 0.08 * Math.max(0, 1 - (t - b) / 0.3) : 1;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ transform: `scale(${pulse})`, background: "rgba(8,4,20,0.66)", border: `3px solid ${col}`, boxShadow: `0 0 40px ${col}66, inset 0 0 30px ${col}33`, padding: "16px 34px", display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 18, height: 18, background: col, opacity: Math.floor(t * 4) % 2 ? 1 : 0.3, boxShadow: `0 0 14px ${col}` }} />
        <div>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 6, color: "#cfc6ff" }}>{done ? "ARRIVED ✓" : "HEARD FROM THE FUTURE"}</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#fff", letterSpacing: 2 }}>{label}</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 900, color: col, fontVariantNumeric: "tabular-nums", minWidth: 220, textAlign: "right", textShadow: `0 0 24px ${col}` }}>
          {done ? "0.0s" : `-${left.toFixed(1)}s`}
        </div>
      </div>
    </div>
  );
};

/** End title over the final shot + black card. */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, 58.5, 58.9);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", bottom: 170, left: 0, right: 0, textAlign: "center", fontFamily: UI, opacity: k }}>
      <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: 18, color: "#fff", textShadow: `0 0 40px ${PU}, 0 0 80px ${CY}66`, ...stroke(10) }}>VYRNØX</div>
      <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 12, color: CY, ...stroke(6) }}>EPISODE 2 · EPISODE 3 SOON</div>
    </div>
  );
};

/** Colour grade, neon bloom tint, vignette, grain, glitch/whip flashes, final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const hits = [cue("glassFuture"), cue("stepsFuture"), cue("spin"), cue("signalLost"), cue("glassReal")];
  const glitch = hits.reduce((m, f) => Math.max(m, t >= f && t < f + 0.3 ? 1 - (t - f) / 0.3 : 0), 0) + (t > cue("signalLost") && t < cue("signalLost") + 0.9 ? 0.6 : 0);
  const flash = [cue("glassReal"), cue("spin")].reduce((m, f) => Math.max(m, t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0);
  const recap = 1 - ramp(t, 4.6, 5.0);
  const red = 0.05 * ramp(t, 28, 29);
  const dips = SCENE_STARTS.slice(1).filter((s) => s === 7).reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(t - s) / 0.1)), 0);
  const black = Math.max(ramp(t, cue("black") - 0.05, cue("black") + 0.05) * 0.86, dips * 0.8);
  const shift = glitch * 14 * (r() - 0.5) * 2;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(4,0,12,0.74) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(120,60,255,0.10), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,200,255,0.08))", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,20,50,${red})`, mixBlendMode: "overlay" }} />
      {glitch > 0 && (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: `${20 + r() * 50}%`, height: 40 + r() * 120, background: `rgba(46,242,255,${0.18 * glitch})`, transform: `translateX(${shift * 3}px)`, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: `${10 + r() * 70}%`, height: 20 + r() * 60, background: `rgba(178,107,255,${0.22 * glitch})`, transform: `translateX(${-shift * 3}px)`, mixBlendMode: "screen" }} />
        </>
      )}
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(r() * 1000)} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      {recap > 0 && (
        <div style={{ position: "absolute", inset: 0, opacity: recap, background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)" }} />
      )}
      <div style={{ position: "absolute", inset: 0, background: `rgba(220,240,255,${flash * 0.5})` }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black }} />
    </>
  );
};

/** Subtle channel watermark, top right inside the safe area. */
export const Watermark: React.FC<{ t: number }> = ({ t }) => {
  if (t > cue("black") - 1.2) return null;
  return (
    <div style={{ position: "absolute", top: 120, right: 70, fontFamily: UI, fontSize: 30, fontWeight: 900, letterSpacing: 8, color: "#fff", opacity: 0.42, textShadow: `0 0 14px ${PU}` }}>
      VYRNØX <span style={{ color: CY, fontSize: 22, letterSpacing: 4 }}>EP.2</span>
    </div>
  );
};
