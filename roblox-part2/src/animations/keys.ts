import { clamp, easeInOut, lerp, noise1, type V3 } from "../lib/time";

export type Ease = (x: number) => number;

/** Scalar keyframes [[t, v], ...] with easing per segment (default ease-in-out). */
export const keys = (t: number, k: [number, number][], ease: Ease = easeInOut): number => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) {
    const [t0, v0] = k[i];
    const [t1, v1] = k[i + 1];
    if (t <= t1) return lerp(v0, v1, ease(clamp((t - t0) / Math.max(1e-6, t1 - t0))));
  }
  return k[k.length - 1][1];
};

export const vkeys = (t: number, k: [number, V3][], ease: Ease = easeInOut): V3 => [0, 1, 2].map((i) => keys(t, k.map(([kt, v]) => [kt, v[i]] as [number, number]), ease)) as V3;

/** Movement along waypoints. Linear inside, eased at the first/last key. Returns gait phase from distance. */
export const path = (t: number, k: [number, V3][], stride = 0.8) => {
  const segLen = (a: V3, b: V3) => Math.hypot(b[0] - a[0], b[2] - a[2]);
  const t0 = k[0][0];
  const tN = k[k.length - 1][0];
  // global easing: ease-in over first 0.35s and ease-out over last 0.35s, keeping it simple and smooth
  const total = tN - t0;
  const e = Math.min(0.35, total / 3);
  const remap = (x: number) => {
    // integral of a trapezoid velocity profile, normalised
    const tt = clamp(x - t0, 0, total);
    const vmax = 1 / (total - e);
    if (tt < e) return (vmax * tt * tt) / (2 * e);
    if (tt > total - e) { const r = total - tt; return 1 - (vmax * r * r) / (2 * e); }
    return vmax * (tt - e / 2);
  };
  const u = remap(t) * total + t0; // eased time
  let pos: V3 = k[0][1];
  let dist = 0;
  let heading = 0;
  let moving = t > t0 && t < tN;
  for (let i = 0; i < k.length - 1; i++) {
    const [a, pa] = k[i];
    const [b, pb] = k[i + 1];
    const L = segLen(pa, pb);
    heading = Math.atan2(pb[0] - pa[0], pb[2] - pa[2]);
    if (u <= b) {
      const f = clamp((u - a) / Math.max(1e-6, b - a));
      pos = [lerp(pa[0], pb[0], f), lerp(pa[1], pb[1], f), lerp(pa[2], pb[2], f)];
      dist += L * f;
      break;
    }
    dist += L;
    pos = pb;
  }
  if (u >= tN) moving = false;
  const speed = moving ? Math.min(1, (t - t0) / e, (tN - t) / e) : 0;
  return { pos, heading, phase: (dist / stride) * Math.PI, speed: clamp(speed) };
};

export const yawTo = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);
export const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** head yaw needed for an actor (pos, body yaw) to look at a point */
export const headYawTo = (pos: V3, rotY: number, target: V3, limit = 1.25) => clamp(wrap(yawTo(pos, target) - rotY), -limit, limit);

export const blinkAt = (t: number, seed = 0) => {
  // a blink roughly every 2.8–4.5 s, 0.14 s long
  const period = 3.4 + noise1(Math.floor(t / 3.4), seed) * 1.0;
  const ph = (t % period) / 0.14;
  return ph < 1 ? Math.sin(ph * Math.PI) : 0;
};

export const handheld = (t: number, amp = 0.012, seed = 1): V3 => [noise1(t * 0.7, seed) * amp, noise1(t * 0.6, seed + 3) * amp, noise1(t * 0.5, seed + 7) * amp * 0.5];
