import { TL } from "../lib/time";

const byId = Object.fromEntries(TL.lines.map((l) => [l.id, l]));
/** narration line timing (seconds) */
export const ln = (id: string) => byId[id] as (typeof TL.lines)[number];
/** 0..1 "talking" signal for lip-sync of a line: crude syllable flapping from word timings */
export const talk = (t: number, id: string) => {
  const l = ln(id);
  if (t < l.start || t > l.end) return 0;
  for (const w of l.words) if (t >= w.s && t <= w.e) return Math.abs(Math.sin(((t - w.s) / Math.max(0.08, w.e - w.s)) * Math.PI * 1.5));
  return 0;
};
