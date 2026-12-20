import { cue, mulberry32, noise1, ramp, window4 } from "../lib/time";
import { SCENE_STARTS } from "../scenes/director";

const UI = "Inter, sans-serif";
const CY = "#2ef2ff";
const PU = "#b26bff";
const MG = "#ff00d4";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px #000`, paintOrder: "stroke fill" as const });

/** 0–7 s: "previously" tag over the recap, then the hook as the Static comes for him. */
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const prev = window4(t, 0.15, 0.4, 3.0, 3.35);
  const hook = window4(t, 5.25, 5.5, 6.55, 6.95);
  const g = t > 5.25 && t < 5.6 ? noise1(t * 70, 5) * 18 : 0;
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
        <div style={{ position: "absolute", top: 200, left: 40, right: 40, textAlign: "center", fontFamily: UI, opacity: hook }}>
          <div style={{ display: "inline-block", border: `3px solid ${MG}`, background: "rgba(20,0,16,0.6)", padding: "8px 24px", fontSize: 34, fontWeight: 900, letterSpacing: 10, color: "#fff", marginBottom: 18, boxShadow: `0 0 26px ${MG}77` }}>FINAL EPISODE</div>
          <div style={{ fontSize: 104, fontWeight: 900, color: "#fff", lineHeight: 1.02, transform: `translateX(${g}px)`, textShadow: `${-g * 0.5}px 0 0 ${PU}`, ...stroke(13) }}>THE LAST</div>
          <div style={{ fontSize: 132, fontWeight: 900, color: CY, lineHeight: 1, textShadow: `0 0 40px ${CY}, ${g * 0.5}px 0 0 ${MG}`, ...stroke(14) }}>10 SECONDS</div>
        </div>
      )}
    </>
  );
};

/** "T-minus" HUD: the sound of the Static reaching him, heard ten seconds early — then cancelled. And Mom, on time. */
export const FutureTimer: React.FC<{ t: number }> = ({ t }) => {
  const a = cue("reachFuture"), b = cue("reach"), off = cue("off"), mv = cue("momVoice");
  let label: string, top: string, value: string, col: string, vis: number, pulse = 1, blink = true;
  if (t >= a && t < off + 2.6) {
    const cancelled = t >= off;
    vis = window4(t, a, a + 0.2, off + 2.2, off + 2.6);
    label = cancelled ? "FUTURE CANCELLED" : "IT REACHES YOU";
    top = cancelled ? "SIGNAL OFF" : "HEARD FROM THE FUTURE";
    value = cancelled ? "✕" : `-${Math.max(0, b - t).toFixed(1)}s`;
    col = cancelled ? "#ffffff" : "#ff4a6a";
    pulse = cancelled ? 1 + 0.1 * Math.max(0, 1 - (t - off) / 0.3) : 1;
    blink = !cancelled;
  } else if (t >= mv && t < mv + 2.6) {
    vis = window4(t, mv, mv + 0.2, mv + 2.2, mv + 2.6);
    label = "MOM'S VOICE"; top = "HEARD · RIGHT ON TIME ✓"; value = "0.0s"; col = "#ff9ad5";
    pulse = 1 + 0.08 * Math.max(0, 1 - (t - mv) / 0.3);
  } else return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ transform: `scale(${pulse})`, background: "rgba(8,4,20,0.66)", border: `3px solid ${col}`, boxShadow: `0 0 40px ${col}66, inset 0 0 30px ${col}33`, padding: "16px 34px", display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 18, height: 18, background: col, opacity: blink && Math.floor(t * 4) % 2 ? 1 : 0.3, boxShadow: `0 0 14px ${col}` }} />
        <div>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: 6, color: "#cfc6ff" }}>{top}</div>
          <div style={{ fontSize: 40, fontWeight: 900, color: "#fff", letterSpacing: 2 }}>{label}</div>
        </div>
        <div style={{ fontSize: 76, fontWeight: 900, color: col, fontVariantNumeric: "tabular-nums", minWidth: 200, textAlign: "right", textShadow: `0 0 24px ${col}` }}>{value}</div>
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
      <div style={{ fontSize: 64, fontWeight: 900, letterSpacing: 16, color: CY, ...stroke(7) }}>THE END</div>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 8, color: "#cfc6ff", marginTop: 8, ...stroke(5) }}>EPISODE 3 · FINAL EPISODE</div>
    </div>
  );
};

/** Colour grade, neon bloom tint, vignette, grain, glitch/whip flashes, final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const hits = [cue("recapCut"), cue("now"), cue("signal"), cue("phase"), cue("reachFuture"), cue("collapse")];
  const glitch = hits.reduce((m, f) => Math.max(m, t >= f && t < f + 0.3 ? 1 - (t - f) / 0.3 : 0), 0) + (t > cue("recapCut") && t < cue("recapCut") + 0.6 ? 0.5 : 0) + (t > cue("phase") && t < cue("phase") + 1.6 ? 0.35 : 0);
  const flash = [cue("now"), cue("collapse")].reduce((m, f) => Math.max(m, t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0) + (t >= cue("off") && t < cue("off") + 0.12 ? 0.6 : 0);
  const recap = 1 - ramp(t, 4.6, 5.0);
  const red = 0.05 * ramp(t, 19.6, 21) * (1 - ramp(t, cue("off"), cue("off") + 0.5));
  const warm = 0.06 * ramp(t, cue("lightsOn"), cue("lightsOn") + 2);
  const dips = SCENE_STARTS.slice(1).filter((s) => s === 7).reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(t - s) / 0.1)), 0);
  const black = Math.max(ramp(t, cue("black") - 0.05, cue("black") + 0.05) * 0.86, dips * 0.8);
  const shift = glitch * 14 * (r() - 0.5) * 2;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 48%, rgba(4,0,12,0.74) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(120,60,255,0.10), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(0,200,255,0.08))", mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,20,50,${red})`, mixBlendMode: "overlay" }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,170,90,${warm})`, mixBlendMode: "soft-light" }} />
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
      VYRNØX <span style={{ color: CY, fontSize: 22, letterSpacing: 4 }}>EP.3</span>
    </div>
  );
};
