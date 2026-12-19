import { cue, easeOut, mulberry32, noise1, ramp, window4 } from "../lib/time";
import { SCENE_STARTS } from "../scenes/director";

const UI = "Inter, sans-serif";
const CY = "#2ef2ff";
const PU = "#b26bff";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px #000`, paintOrder: "stroke fill" as const });

/** 0–7 s animated hook caption. */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const vis = window4(t, 0.1, 0.35, 6.4, 6.9);
  if (vis <= 0) return null;
  const words = ["THIS", "BOY", "HEARS", "EVERYTHING"];
  const k10 = easeOut(ramp(t, 1.25, 1.6));
  const glitch = t > 1.25 && t < 1.55 ? noise1(t * 70, 5) * 18 : 0;
  return (
    <div style={{ position: "absolute", top: 210, left: 40, right: 40, textAlign: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ fontSize: 76, fontWeight: 900, color: "#fff", lineHeight: 1.05, letterSpacing: -1 }}>
        {words.map((w, i) => {
          const k = easeOut(ramp(t, 0.2 + i * 0.16, 0.45 + i * 0.16));
          return <span key={w} style={{ display: "inline-block", margin: "0 12px", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, ...stroke(12) }}>{w}</span>;
        })}
      </div>
      <div style={{ marginTop: 6, fontSize: 132, fontWeight: 900, lineHeight: 1, color: CY, transform: `translateX(${glitch}px) scale(${0.6 + 0.4 * k10})`, opacity: k10, textShadow: `0 0 40px ${CY}, ${-glitch * 0.5}px 0 0 ${PU}`, ...stroke(14) }}>
        10 SECONDS
      </div>
      <div style={{ fontSize: 80, fontWeight: 900, color: PU, opacity: easeOut(ramp(t, 1.7, 2.0)), textShadow: `0 0 30px ${PU}`, ...stroke(12) }}>EARLY</div>
    </div>
  );
};

const COUNTERS: [number, number, string][] = [
  [cue("momFuture"), cue("momReal"), "MOM'S VOICE"],
  [cue("ringFuture"), cue("ringReal"), "PHONE CALL"],
  [cue("voiceFuture"), cue("voiceReal"), "THE VOICE"],
];

/** "T-minus" HUD: counts the 10 seconds between a sound from the future and the real thing. */
export const FutureTimer: React.FC<{ t: number }> = ({ t }) => {
  const c = COUNTERS.find(([a, b]) => t >= a && t < b + 0.8);
  if (!c) return null;
  const [a, b, label] = c;
  const left = Math.max(0, b - t);
  const done = t >= b;
  const vis = window4(t, a, a + 0.2, b + 0.5, b + 0.8);
  const col = label === "THE VOICE" ? "#ff4a6a" : CY;
  const top = t < 7 ? 640 : 230;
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

const PREDICTIONS: [number, string][] = [[cue("mug"), "FALLING MUG"], [cue("quiz"), "POP QUIZ"], [cue("notif"), "NOTIFICATION"], [cue("awesome"), "NEVER WRONG"]];

/** Montage labels (29–41 s). */
export const Montage: React.FC<{ t: number }> = ({ t }) => {
  const i = PREDICTIONS.findIndex(([a], k) => t >= a && (k === PREDICTIONS.length - 1 ? t < 40.8 : t < PREDICTIONS[k + 1][0]));
  if (i < 0) return null;
  const [a, label] = PREDICTIONS[i];
  const k = easeOut(ramp(t, a + 0.05, a + 0.35));
  const vis = i === 3 ? 1 - ramp(t, 40.3, 40.8) : 1;
  const check = ramp(t, a + 0.9, a + 1.05);
  const num = i === 3 ? Math.min(147, Math.floor(3 + 144 * easeOut(ramp(t, a + 0.3, a + 2.2)))) : i + 1;
  return (
    <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 10, color: PU, opacity: k, ...stroke(6) }}>PREDICTION #{num}</div>
      <div style={{ fontSize: 92, fontWeight: 900, color: "#fff", transform: `translateX(${(1 - k) * -120}px)`, opacity: k, ...stroke(12) }}>
        {label} <span style={{ color: CY, opacity: check, textShadow: `0 0 30px ${CY}`, display: "inline-block", transform: `scale(${0.4 + 0.6 * check})` }}>✓</span>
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
      <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 12, color: CY, ...stroke(6) }}>EPISODE 1 · TO BE CONTINUED</div>
    </div>
  );
};

/** Colour grade, neon bloom tint, vignette, grain, glitch/whip flashes, final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const future = [cue("momFuture"), cue("ringFuture"), cue("voiceFuture")];
  const glitch = future.reduce((m, f) => Math.max(m, t >= f && t < f + 0.3 ? 1 - (t - f) / 0.3 : 0), 0);
  const whips = [cue("mug"), cue("quiz"), cue("notif"), cue("awesome")];
  const whip = whips.reduce((m, f) => Math.max(m, 1 - Math.min(1, Math.abs(t - f + 0.02) / 0.1)), 0);
  const reveal = t >= cue("reveal") && t < cue("reveal") + 0.35 ? 1 - (t - cue("reveal")) / 0.35 : 0;
  const red = ramp(t, cue("blackout") + 0.4, cue("blackout") + 1.2) * (1 - ramp(t, cue("reveal"), cue("reveal") + 0.3)) * 0.07;
  const dips = SCENE_STARTS.slice(1).filter((s) => s !== 29).reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(t - s) / 0.1)), 0);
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
      <div style={{ position: "absolute", inset: 0, background: `rgba(220,240,255,${whip * 0.55})` }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(140,250,255,${reveal * 0.6})` }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black }} />
    </>
  );
};
