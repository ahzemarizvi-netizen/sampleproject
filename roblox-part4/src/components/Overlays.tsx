import { cue, easeOut, mulberry32, noise1, ramp, window4 } from "../lib/time";

const UI = "Inter, sans-serif";
// VYRNØX palette
const PURPLE = "#8000FF";
const CYAN = "#00E5FF";
const MAGENTA = "#FF00D4";

/** 0–4.8 s: "FINAL PART" tag over the cold open. */
export const PartTag: React.FC<{ t: number }> = ({ t }) => {
  const vis = window4(t, 0.1, 0.35, 4.4, 4.8);
  if (vis <= 0) return null;
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: UI, opacity: vis }}>
      <div style={{ background: "rgba(8,8,23,0.72)", border: `3px solid ${PURPLE}`, padding: "12px 30px", fontSize: 34, fontWeight: 900, letterSpacing: 8, color: "#fff", boxShadow: `0 0 30px ${PURPLE}88` }}>
        ONLY ONE RULE… <span style={{ color: CYAN }}>FINAL PART</span>
      </div>
    </div>
  );
};

/** Scene 5: an original in-game "reset character" menu; a cursor clicks YES on "...pressed reset." */
export const ResetDialog: React.FC<{ t: number }> = ({ t }) => {
  const a = cue("s5_dialog"), yes = cue("s5_yes"), reset = cue("s5_reset");
  const vis = window4(t, a, a + 0.25, reset - 0.05, reset + 0.05);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, a, a + 0.35));
  const press = t > yes && t < yes + 0.18 ? 1 : 0;
  const hot = ramp(t, yes - 0.6, yes - 0.25);
  // cursor: drifts in from bottom-right and settles on YES
  const cx = 820 - 470 * easeOut(ramp(t, a + 0.6, yes - 0.25));
  const cy = 1180 - 380 * easeOut(ramp(t, a + 0.6, yes - 0.25)) + (press ? 6 : 0);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: vis, fontFamily: UI }}>
      <div style={{ position: "absolute", top: 500, left: 110, right: 110, transform: `scale(${0.9 + 0.1 * k})`, background: "rgba(8,8,23,0.9)", border: `4px solid ${CYAN}`, borderRadius: 22, padding: "34px 40px 40px", boxShadow: `0 0 60px ${CYAN}66, inset 0 0 40px ${PURPLE}44`, textAlign: "center" }}>
        <div style={{ color: CYAN, fontSize: 30, fontWeight: 900, letterSpacing: 6, marginBottom: 14 }}>⟲ MENU</div>
        <div style={{ color: "#fff", fontSize: 64, fontWeight: 900, lineHeight: 1.05 }}>RESET CHARACTER?</div>
        <div style={{ color: "#c9c3e6", fontSize: 32, fontWeight: 700, marginTop: 14 }}>You will respawn at the spawn point.</div>
        <div style={{ display: "flex", gap: 34, justifyContent: "center", marginTop: 34 }}>
          <div style={{ width: 300, padding: "20px 0", borderRadius: 14, background: hot ? `rgba(0,229,255,${0.25 + 0.55 * hot + press * 0.2})` : "rgba(0,229,255,0.2)", border: `3px solid ${CYAN}`, color: "#fff", fontSize: 50, fontWeight: 900, transform: `scale(${1 - press * 0.06})`, boxShadow: hot ? `0 0 ${30 * hot}px ${CYAN}` : "none" }}>YES</div>
          <div style={{ width: 300, padding: "20px 0", borderRadius: 14, background: "rgba(255,255,255,0.06)", border: "3px solid #5b5577", color: "#bdb8d6", fontSize: 50, fontWeight: 900 }}>NO</div>
        </div>
      </div>
      <svg width="70" height="90" viewBox="0 0 70 90" style={{ position: "absolute", left: cx, top: cy, filter: "drop-shadow(0 4px 6px #000)" }}>
        <path d="M4 4 L4 70 L22 54 L34 84 L46 78 L34 50 L58 50 Z" fill="#fff" stroke="#080817" strokeWidth="5" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** The server chat: Alex joins again, the duplicate is found and removed; later he leaves; epilogue. */
export const ServerChat: React.FC<{ t: number }> = ({ t }) => {
  const S = (s: string) => <span style={{ color: CYAN }}>{s}</span>;
  const rows: { at: number; el: React.ReactNode; warn?: boolean }[] = [
    { at: cue("s6_join"), el: <>{S("[SERVER]:")} <span style={{ color: CYAN }}>Alex</span> has joined the game.</> },
    { at: cue("s6_dup"), el: <><span style={{ color: MAGENTA }}>⚠ [SERVER]:</span> Duplicate user “Alex” found. Removing…</>, warn: true },
    { at: cue("s7_break") + 0.35, el: <>{S("[SERVER]:")} Duplicate removed.</> },
    { at: cue("s8_left"), el: <>{S("[SERVER]:")} <span style={{ color: MAGENTA }}>Alex</span> has left the game.</> },
    { at: cue("s8_join"), el: <>{S("[SERVER]:")} <span style={{ color: CYAN }}>Sam</span> joined the game.</> },
    { at: cue("s8_hi"), el: <><span style={{ color: "#ff6a8a", fontFamily: "'DejaVu Sans', sans-serif" }}>▒▒▒▒</span>: hi Sam :)</> },
  ];
  const wins: [number, number][] = [[cue("s6_join") - 0.05, 48.4], [cue("s8_left") - 0.05, cue("black")]];
  const win = wins.find(([a, b]) => t >= a && t < b + 0.3);
  if (!win) return null;
  const vis = window4(t, win[0], win[0] + 0.2, win[1], win[1] + 0.3);
  const shown = rows.filter((r) => r.at >= win[0] && r.at <= win[1] && t >= r.at);
  const pop = (s: number) => easeOut(ramp(t, s, s + 0.3));
  const last = shown[shown.length - 1];
  const jx = last && last.warn && t - last.at < 0.4 ? noise1(t * 60, 3) * 18 : 0;
  return (
    <div style={{ position: "absolute", top: 210, left: 60, right: 60, opacity: vis, fontFamily: UI, transform: `translateX(${jx}px)` }}>
      <div style={{ background: "rgba(8,8,23,0.82)", border: `3px solid ${PURPLE}`, borderRadius: 16, boxShadow: `0 0 40px ${PURPLE}55`, overflow: "hidden" }}>
        <div style={{ background: "rgba(128,0,255,0.35)", padding: "12px 26px", color: "#fff", fontSize: 28, fontWeight: 900, letterSpacing: 4 }}>
          <span>💬 CHAT</span>
        </div>
        <div style={{ padding: "18px 28px 24px", display: "flex", flexDirection: "column", gap: 8 }}>
          {shown.map((r) => (
            <div key={r.at} style={{ opacity: pop(r.at), transform: `translateY(${(1 - pop(r.at)) * 24}px)`, fontSize: 40, fontWeight: 800, color: "#fff", lineHeight: 1.25, textShadow: "0 2px 6px #000" }}>{r.el}</div>
          ))}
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

/** Final card over black: the end of the series. */
export const EndCard: React.FC<{ t: number }> = ({ t }) => {
  const k = ramp(t, cue("black") + 0.1, cue("black") + 0.35);
  if (k <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: UI, opacity: k }}>
      <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 12, color: "#fff", opacity: 0.7 }}>ONLY ONE RULE</div>
      <div style={{ fontSize: 76, fontWeight: 900, letterSpacing: 18, color: CYAN, textShadow: `0 0 28px ${CYAN}` }}>THE END</div>
    </div>
  );
};

/** Colour grade, vignette, grain, glitches, flashes and the final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const hits = [cue("s2_lock"), cue("s4_open"), cue("s5_reset"), cue("s6_respawn"), cue("s6_dup"), cue("s7_break"), cue("s7_break") + 0.7, cue("s7_dark1"), cue("s8_hi")];
  const glitch = hits.reduce((m, f) => Math.max(m, t >= f && t < f + 0.3 ? 1 - (t - f) / 0.3 : 0), 0);
  const flash = [cue("s5_reset"), cue("s6_respawn"), cue("s7_break"), cue("s8_leave")].reduce((m, f) => Math.max(m, t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0);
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
      <div style={{ position: "absolute", inset: 0, background: `rgba(200,250,255,${flash * 0.4})` }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black }} />
    </>
  );
};
