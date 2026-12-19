import { cue, easeOut, mulberry32, noise1, ramp, window4 } from "../lib/time";
import { ln } from "../scenes/lines";

const UI = "Inter, sans-serif";

/** Top HUD: makes the mystery readable in the first frame (3 AM, 1 player online). */
export const Hud: React.FC<{ t: number }> = ({ t }) => {
  const show = 1 - ramp(t, 9.6, 10.0);
  if (show <= 0) return null;
  const blink = Math.floor(t * 2) % 2 ? 1 : 0.35;
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: show, fontFamily: UI }}>
      <div style={{ display: "flex", gap: 22, alignItems: "center", background: "rgba(8,10,16,0.72)", border: "3px solid rgba(255,255,255,0.18)", padding: "18px 34px", borderRadius: 18 }}>
        <span style={{ fontSize: 46, fontWeight: 900, color: "#fff", letterSpacing: 2 }}>3:00 AM</span>
        <span style={{ width: 3, height: 44, background: "rgba(255,255,255,0.3)" }} />
        <span style={{ width: 22, height: 22, borderRadius: 11, background: "#ff3b3b", opacity: blink, boxShadow: "0 0 18px #ff3b3b" }} />
        <span style={{ fontSize: 40, fontWeight: 800, color: "#ffd400" }}>1 OTHER PLAYER ONLINE</span>
      </div>
    </div>
  );
};

/** Scene 1 server-browser close-up. */
export const ServerPanel: React.FC<{ t: number }> = ({ t }) => {
  const a = cue("s1_serverUi");
  const vis = window4(t, a, a + 0.35, 9.75, 10.0);
  if (vis <= 0) return null;
  const zoom = 0.92 + 0.08 * easeOut(ramp(t, a, a + 0.6)) + (t - a) * 0.012;
  const chatT = ln("1_1").words.find((w) => w.w.startsWith("name"))?.s ?? 8.6;
  const chat = ramp(t, chatT - 0.9, chatT - 0.7);
  return (
    <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.45 * vis})`, display: "flex", justifyContent: "center", alignItems: "flex-start", paddingTop: 360, fontFamily: UI }}>
      <div style={{ width: 900, transform: `scale(${zoom})`, opacity: vis, background: "linear-gradient(180deg,#141b26,#0b0f16)", border: "4px solid #2c3a4e", borderRadius: 26, boxShadow: "0 40px 120px rgba(0,0,0,0.7)", overflow: "hidden" }}>
        <div style={{ padding: "30px 40px", background: "#1a2432", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ color: "#fff", fontSize: 44, fontWeight: 900 }}>“Welcome Home”</span>
          <span style={{ color: "#8fa4bf", fontSize: 30, fontWeight: 700 }}>SERVER #0003</span>
        </div>
        <div style={{ padding: "40px 40px 10px", display: "flex", alignItems: "baseline", gap: 24 }}>
          <span style={{ color: "#ffd400", fontSize: 170, fontWeight: 900, lineHeight: 1 }}>1</span>
          <span style={{ color: "#fff", fontSize: 54, fontWeight: 900, lineHeight: 1.05 }}>PLAYER<br />ONLINE</span>
        </div>
        <div style={{ margin: "20px 40px", padding: "22px 26px", background: "rgba(255,255,255,0.06)", borderRadius: 16, display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 84, height: 84, background: "#3a1010", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", color: "#ff6a6a", fontSize: 54, fontWeight: 900 }}>?</div>
          <div>
            <div style={{ color: "#fff", fontSize: 46, fontWeight: 800, letterSpacing: 4 }}>▒▒▒▒</div>
            <div style={{ color: "#8fa4bf", fontSize: 28, fontWeight: 600 }}>in-game · joined 00:00</div>
          </div>
          <div style={{ marginLeft: "auto", width: 26, height: 26, borderRadius: 13, background: "#3bd16f" }} />
        </div>
        <div style={{ margin: "10px 40px 36px", padding: "20px 26px", background: "rgba(0,0,0,0.45)", borderRadius: 16, opacity: chat, transform: `translateY(${(1 - chat) * 20}px)` }}>
          <span style={{ color: "#ff6a6a", fontSize: 38, fontWeight: 800 }}>▒▒▒▒: </span>
          <span style={{ color: "#fff", fontSize: 38, fontWeight: 700 }}>hi Alex :)</span>
        </div>
      </div>
    </div>
  );
};

/** Floating in-game warning messages (Scene 2). */
export const GameMessage: React.FC<{ t: number }> = ({ t }) => {
  const m1 = cue("s2_msg1");
  const m2 = cue("s2_msg2");
  const end = ln("2_2").end + 0.9;
  const second = t >= m2;
  const start = second ? m2 : m1;
  const vis = window4(t, m1, m1 + 0.25, end, end + 0.35);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, start, start + 0.35));
  const glitch = t - start < 0.3 ? noise1(t * 60, 4) * 26 : 0;
  const title = second ? "RULE NUMBER ONE" : "SYSTEM";
  const text = second ? "Never open the front door after midnight." : "Welcome to your new home. Follow the rules.";
  const chars = Math.floor(text.length * ramp(t, start + 0.1, start + (second ? 1.6 : 1.2)));
  const float = Math.sin(t * 1.6) * 8;
  return (
    <div style={{ position: "absolute", top: 390 + float, left: 70, right: 70, display: "flex", justifyContent: "center", opacity: vis, fontFamily: UI }}>
      <div style={{ transform: `translateX(${glitch}px) scale(${0.85 + 0.15 * k})`, background: "rgba(10,4,4,0.82)", border: `4px solid ${second ? "#ff3b3b" : "#ffd400"}`, borderRadius: 20, padding: "34px 44px", boxShadow: `0 0 60px ${second ? "rgba(255,40,40,0.45)" : "rgba(255,210,0,0.3)"}`, textAlign: "center" }}>
        <div style={{ color: second ? "#ff4a4a" : "#ffd400", fontSize: 40, fontWeight: 900, letterSpacing: 6, marginBottom: 14 }}>⚠ {title}</div>
        <div style={{ color: "#fff", fontSize: 64, fontWeight: 900, lineHeight: 1.12, minHeight: 144 }}>
          {text.slice(0, chars)}
          <span style={{ opacity: chars < text.length ? 1 : 0 }}>▌</span>
        </div>
      </div>
    </div>
  );
};

/** Scene 6 system banner. */
export const JoinBanner: React.FC<{ t: number }> = ({ t }) => {
  const a = cue("s6_msg");
  const vis = window4(t, a, a + 0.2, cue("s6_turn") - 0.6, cue("s6_turn") - 0.2);
  if (vis <= 0) return null;
  const k = easeOut(ramp(t, a, a + 0.4));
  return (
    <div style={{ position: "absolute", top: 300, left: 60, right: 60, display: "flex", justifyContent: "center", opacity: vis, fontFamily: UI }}>
      <div style={{ transform: `translateY(${(1 - k) * -60}px)`, background: "rgba(25,0,0,0.85)", border: "4px solid #ff3b3b", borderRadius: 20, padding: "26px 40px", textAlign: "center", boxShadow: "0 0 80px rgba(255,30,30,0.5)" }}>
        <div style={{ color: "#ff5a5a", fontSize: 36, fontWeight: 900, letterSpacing: 6 }}>[ SERVER ]</div>
        <div style={{ color: "#fff", fontSize: 70, fontWeight: 900, lineHeight: 1.08 }}>
          <span style={{ color: "#ffd400" }}>PLAYER 2</span> HAS JOINED THE SERVER.
        </div>
      </div>
    </div>
  );
};

/** Colour grade, vignette, film grain, flashes and the final black. */
export const Grade: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  const r = mulberry32(frame + 1);
  const flashes = [cue("s4_dup"), cue("s5_reveal"), cue("s6_reveal")];
  const flash = flashes.reduce((m, f) => Math.max(m, t >= f && t < f + 0.25 ? 1 - (t - f) / 0.25 : 0), 0);
  const red = t >= cue("s4_warn") && t < 54 ? 0.12 : t > cue("s6_msg") ? 0.1 : 0;
  // quick dips to black on scene changes (story cuts), and the final black screen
  const dips = [10, 24, 39, 54, 73].reduce((m, s) => Math.max(m, 1 - Math.min(1, Math.abs(t - s) / 0.12)), 0);
  const black = Math.max(ramp(t, cue("black") - 0.05, cue("black") + 0.05), dips * 0.85);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.72) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(10,30,60,0.22), rgba(0,0,0,0) 35%, rgba(0,0,0,0) 70%, rgba(20,10,0,0.25))", mixBlendMode: "multiply" }} />
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,20,20,${red})`, mixBlendMode: "overlay" }} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(r() * 1000)} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${flash * 0.35})` }} />
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: black }} />
    </>
  );
};
