import { TL, ramp } from "../lib/time";

type Word = { w: string; s: number; e: number; hot: number };
type Chunk = { words: Word[]; s: number; e: number; voice: string; style: string };

export const HOT = ["#ffffff", "#2ef2ff", "#b26bff"];

/** Short, mobile-friendly chunks (≤ 4 words / ~16 chars). */
const CHUNKS: Chunk[] = TL.lines.flatMap((l) => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e, voice: l.voice, style: l.style }); cur = []; };
  l.words.forEach((w) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length >= 4 || len + w.w.length > 16) push();
    cur.push(w as Word);
    if (/[.,…!?:]$/.test(w.w.replace(/[’‘'"“”]$/, ""))) push();
  });
  push();
  return out.map((c, i) => ({ ...c, e: i < out.length - 1 ? out[i + 1].s : Math.min(l.end + 0.5, c.e + 0.6) }));
});

export const Subtitles: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((k) => t >= k.s - 0.03 && t < k.e);
  if (!c) return null;
  const pop = ramp(t, c.s - 0.03, c.s + 0.09);
  const speaker = c.voice === "mom" ? "MOM" : c.voice === "mystery" ? "FUTURE ALEX" : "";
  const italic = c.voice !== "narr";
  const tag = c.voice === "mom" ? "#ff9ad5" : "#2ef2ff";
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1240, display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "none", fontFamily: "Inter, sans-serif" }}>
      {speaker && (
        <div style={{ fontSize: 38, fontWeight: 900, letterSpacing: 8, color: tag, opacity: pop, marginBottom: 10, WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>{speaker}</div>
      )}
      <div style={{ fontWeight: 900, fontSize: 88, lineHeight: 1.08, textAlign: "center", textTransform: "uppercase", letterSpacing: -1, fontStyle: italic ? "italic" : "normal", transform: `scale(${0.86 + 0.14 * pop})`, opacity: pop }}>
        {c.words.map((w, i) => {
          const active = t >= w.s && t < w.e + 0.05;
          const spoken = t >= w.s;
          const col = HOT[w.hot] ?? "#fff";
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 22px", color: col, opacity: spoken ? 1 : 0.55, transform: active ? "scale(1.1) translateY(-4px)" : "scale(1)", WebkitTextStroke: "14px #000", paintOrder: "stroke fill", textShadow: w.hot ? `0 0 28px ${col}, 0 10px 24px rgba(0,0,0,0.85)` : "0 10px 24px rgba(0,0,0,0.85)" }}>
              {w.w.replace(/[“”"‘]/g, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const SUBTITLE_CHUNKS = CHUNKS;
