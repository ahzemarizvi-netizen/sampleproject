import { TL } from "./lib/time";

/** one word at a time, lowercase, lime with a thick black outline, pop-in on every word */
export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const w = TL.words.find((x) => t >= x.start && t < x.end + 0.02);
  if (!w || t > TL.cues.boom - 0.02) return null;
  const lt = t - w.start;
  const s = lt < 0.06 ? 0.55 + (lt / 0.06) * 0.6 : lt < 0.13 ? 1.15 - ((lt - 0.06) / 0.07) * 0.15 : 1;
  const big = w.w === "ah-choo!";
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1920 * 0.64, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{
        transform: `scale(${s * (big ? 1.35 : 1)}) rotate(${big ? -4 : 0}deg)`, fontFamily: "Inter", fontWeight: 900, fontSize: 104, color: "#E8FF3A",
        WebkitTextStroke: "16px #000", paintOrder: "stroke fill", letterSpacing: 1, textShadow: "0 8px 0 rgba(0,0,0,0.55), 0 0 24px rgba(0,0,0,0.25)",
      }}>{w.w}</div>
    </div>
  );
};
