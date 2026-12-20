import timeline from "../data/timeline.json";

export const FPS = 30;
export const DURATION_S = timeline.duration;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export type Cue = keyof typeof timeline.cues;
export const cue = (c: Cue): number => timeline.cues[c];
export const TL = timeline;

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0→1 between a and b, clamped */
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x: number) => x * x * x;
/** smoothstep window: rises a→b, falls c→d */
export const window4 = (t: number, a: number, b: number, c: number, d: number) =>
  smooth(ramp(t, a, b)) * (1 - smooth(ramp(t, c, d)));

/** deterministic value noise in [-1,1] */
export const noise1 = (x: number, seed = 0) => {
  const h = (n: number) => {
    const s = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(h(i), h(i + 1), u);
};

export const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type V3 = [number, number, number];
