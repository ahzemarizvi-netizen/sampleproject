import { TL, ramp } from "../lib/time";

type Word = { w: string; s: number; e: number; hot: boolean };
type Chunk = { words: Word[]; s: number; e: number; style: string };

/** Split every narration line into short, mobile-friendly chunks (≤ 4 words / ~20 chars). */
const CHUNKS: Chunk[] = TL.lines.flatMap((l) => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  const push = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e, style: l.style }); cur = []; };
  l.words.forEach((w) => {
    const len = cur.reduce((n, x) => n + x.w.length + 1, 0);
    if (cur.length >= 4 || len + w.w.length > 16) push();
    cur.push(w);
    if (/[.,…!?:]$/.test(w.w.replace(/[’‘'"]$/, ""))) push();
  });
  push();
  // keep each chunk on screen until the next one starts (max 0.6 s overhang)
  return out.map((c, i) => ({ ...c, e: i < out.length - 1 ? out[i + 1].s : Math.min(l.end + 0.5, c.e + 0.6) }));
});

const HOT_INDEX = new Map<Word, number>();
let hotN = 0;
CHUNKS.forEach((c) => c.words.forEach((w) => { if (w.hot) HOT_INDEX.set(w, hotN++); }));

export const Subtitles: React.FC<{ t: number }> = ({ t }) => {
  const c = CHUNKS.find((k) => t >= k.s - 0.03 && t < k.e);
  if (!c) return null;
  const pop = ramp(t, c.s - 0.03, c.s + 0.09);
  const italic = c.style === "message" || c.style === "whisper" || c.style === "own_voice";
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1215, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 86,
          lineHeight: 1.08,
          textAlign: "center",
          textTransform: "uppercase",
          letterSpacing: -1,
          fontStyle: italic ? "italic" : "normal",
          transform: `scale(${0.86 + 0.14 * pop})`,
          opacity: pop,
        }}
      >
        {c.words.map((w, i) => {
          const active = t >= w.s && t < w.e + 0.05;
          const spoken = t >= w.s;
          // VYRNØX palette: emphasised words alternate neon cyan / electric purple
          const color = w.hot ? (HOT_INDEX.get(w) ?? 0) % 2 === 0 ? "#00E5FF" : "#B266FF" : "#ffffff";
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                margin: "0 26px",
                color,
                opacity: spoken ? 1 : 0.55,
                transform: active ? "scale(1.1) translateY(-4px)" : "scale(1)",
                WebkitTextStroke: "14px #000",
                paintOrder: "stroke fill",
                textShadow: w.hot ? `0 0 26px ${color}99, 0 10px 24px rgba(0,0,0,0.85)` : "0 10px 24px rgba(0,0,0,0.85)",
              }}
            >
              {w.w.replace(/[‘’]/g, (m) => (m === "’" ? "’" : ""))}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const SUBTITLE_CHUNKS = CHUNKS;
