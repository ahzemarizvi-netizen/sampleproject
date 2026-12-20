import { keys, path, yawTo } from "../animations/keys";
import { C, CORRIDOR_MID_X } from "../environments/Corridor";
import { clamp, cue, noise1, ramp, smooth, type V3 } from "../lib/time";
import type { PhoneMode } from "../components/holoDraw";
import { handPos, heldPhone } from "./base";
import type { World } from "./types";

/** Whole-episode staging shared by the scenes: where the Static is, the phone in Alex's hands, the power. */

export const HALL_Z = (C.alcove.z0 + C.alcove.z1) / 2;
/** Where Episode 2 left Alex: just out of the alcove, in the hall. */
export const OUT: V3 = [C.x1 - 0.1, 0, HALL_Z];
export const HALL_END: V3 = [CORRIDOR_MID_X, 0, 12.7];
/** Back against the bedroom door, inside the room. */
export const DOORSIDE: V3 = [3.2, 0, 0.95];
/** Where Alex makes his stand: the middle of the room, facing the door. */
export const STAND: V3 = [1.7, 0, -0.6];
/** The Static, just inside the door once it has pushed through. */
export const ENTRY: V3 = [3.55, 0, 1.05];
const toAlex = [STAND[0] - ENTRY[0], STAND[2] - ENTRY[2]];
const gap = Math.hypot(toAlex[0], toAlex[1]);
/** Arm's length from Alex: where the Static is when the future says it reaches him. */
export const NEAR: V3 = [STAND[0] - (toAlex[0] / gap) * 0.98, 0, STAND[2] - (toAlex[1] / gap) * 0.98];
export const FACE_STATIC = yawTo(STAND, ENTRY);
const F: V3 = [Math.sin(FACE_STATIC), 0, Math.cos(FACE_STATIC)];
const SIDE: V3 = [Math.cos(FACE_STATIC), 0, -Math.sin(FACE_STATIC)];
/** Three-quarter two-shot across the gap: Alex's face three-quarters on, the Static side-on. */
export const threeQuarter = (dist = 3.0, h = 1.75): { pos: V3; look: V3 } => {
  const mid: V3 = [(STAND[0] + NEAR[0]) / 2, 0, (STAND[2] + NEAR[2]) / 2];
  const d: V3 = [-SIDE[0] * 0.85 + F[0] * 0.5, 0, -SIDE[2] * 0.85 + F[2] * 0.5];
  return { pos: [mid[0] + d[0] * dist, h, mid[2] + d[2] * dist], look: [mid[0] + F[0] * 0.4, 1.8, mid[2] + F[2] * 0.4] };
};

/** The Static, for the whole film. */
export const staticAt = (t: number, w: World) => {
  const s = w.stat;
  const off = cue("off"), col = cue("collapse"), ph = cue("phase");
  s.eyes = 1;
  s.headPitch = 0.08;
  if (t < 5.0) {
    // recap: re-forms at the end of the hall and turns round
    s.visible = t > 3.75;
    s.pos = HALL_END;
    s.rotY = keys(t, [[cue("turn"), 0], [cue("turn") + 0.6, Math.PI]]);
    s.dissolve = 1 - ramp(t, 3.75, 4.35);
    s.glitch = 0.3;
    s.eyes = keys(t, [[4.6, 0.6], [4.85, 1.4]]);
  } else if (t < ph) {
    // down the hall after him, slow and certain, then waits at his door
    const p = path(t, [[5.4, HALL_END], [7.0, [CORRIDOR_MID_X, 0, 11.7]], [18.4, [CORRIDOR_MID_X, 0, 2.1]], [19.5, [C.x0 + 0.55, 0, 1.05]]], 1.05);
    s.visible = true;
    s.pos = p.pos; s.phase = p.phase; s.gait = p.speed * 0.6;
    s.rotY = t < 18.4 ? Math.PI : keys(t, [[18.4, Math.PI], [19.3, -Math.PI / 2]]);
    s.glitch = 0.2;
    s.eyes = t < 6 ? keys(t, [[5.0, 1.4], [5.25, 2.0], [6.0, 1.2]]) : 1.1;
  } else if (t < col) {
    s.visible = true;
    const through = ramp(t, ph, ph + 1.8);
    if (t < ph + 1.8) {
      // straight through the closed door, its cubes slipping through the panel
      s.pos = [C.x0 + 0.55 + (ENTRY[0] - C.x0 - 0.55) * smooth(through), 0, 1.05];
      s.rotY = -Math.PI / 2;
      s.glitch = 0.9 - 0.5 * through;
      s.dissolve = 0.45 * (1 - through);
      s.phase = through * Math.PI * 2; s.gait = 0.5;
    } else {
      // the creep: lurching steps, closing the gap to arm's length exactly when the future said it would
      const st = ph + 1.8, end = cue("reach");
      const n = 7;
      const u = clamp((Math.min(t, off) - st) / (end - st));
      const k = Math.min(n - 1e-6, u * n);
      const prog = (Math.floor(k) + smooth(k - Math.floor(k))) / n;
      s.pos = [ENTRY[0] + (NEAR[0] - ENTRY[0]) * prog, 0, ENTRY[2] + (NEAR[2] - ENTRY[2]) * prog];
      s.rotY = yawTo(s.pos, STAND);
      s.phase = k * Math.PI; s.gait = 0.35 * Math.sin((k - Math.floor(k)) * Math.PI);
      s.glitch = 0.25 + 0.3 * u;
      s.dissolve = 0;
    }
    s.reach = keys(t, [[ph + 1.6, 0.25], [30.0, 0.45], [37.0, 0.55], [38.9, 1.0]]);
    s.headPitch = 0.12 + 0.1 * ramp(t, 30, 38);
  } else {
    // starved: it cracks and comes apart
    s.visible = t < col + 2.6;
    s.pos = NEAR; s.rotY = yawTo(NEAR, STAND);
    s.reach = 1; s.headPitch = 0.22;
    s.glitch = 0.4 + 0.6 * ramp(t, col, col + 0.15) * (1 - ramp(t, col + 0.6, col + 1.4));
    s.dissolve = smooth(ramp(t, col + 0.1, col + 2.4));
    s.eyes = 1 - ramp(t, col, col + 0.7);
    w.lights.burst = ramp(t, col - 0.05, col + 0.05) * (1 - ramp(t, col + 0.1, col + 1.6));
  }
  // after the phone dies it freezes solid: its shiver stops
  w.statClock = t < off ? t : t < col ? off : off + (t - col) * 0.35;
  if (t >= off && t < col) { s.glitch = 0; s.eyes = 1 - 0.35 * ramp(t, off, off + 1.2); }
  w.lights.staticGlow = s.visible ? (1 - s.dissolve) * (t >= off && t < col ? 0.55 : 1) : 0;
};

/** Power: blackout until the future is switched off; then the house and the city come back. */
export const lightsAt = (t: number, w: World) => {
  const on = cue("lightsOn");
  // the neon stutters back on before it holds
  const stutter = t < on ? 0 : t > on + 1.2 ? 1 : [0.4, 0, 0.8, 0.15, 1, 0.5, 1][Math.floor((t - on) / 0.17)] ?? 1;
  const p = clamp(stutter);
  w.lights.power = p;
  w.neon = 0.14 + 0.86 * p;
  w.lights.key = 0.2 + 0.8 * p;
  w.lights.red = 1 - p;
  w.exposure = 1.5 - 0.07 * p;
  w.window = 0.12;
  w.crack = 1;
  w.cityWake = ramp(t, on + 1.6, on + 4.6);
  const ha = ramp(t, on + 0.7, on + 1.4);
  w.holo = { mode: ha > 0 ? "idle" : "off", lt: t - on, alpha: ha * (noise1(t * 9, 3) > -0.6 || t > on + 1.6 ? 1 : 0.3) };
};

/** Alex holding the phone up in both hands (k = how far it is raised). */
export const holdPhone = (w: World, k: number, mode: PhoneMode, lt: number, val = 0, buzz = 0) => {
  const a = w.alex;
  a.armL = [-0.2 - 1.1 * k, -0.7 * k];
  a.armR = [-0.2 - 1.1 * k, -0.7 * k];
  w.phone = {
    pos: k > 0.02 ? heldPhone(a, 0.12, 0.2) : handPos(a, 1, 0.8),
    rot: k > 0.02 ? [-0.75, a.rotY + Math.PI, 0] : [0.1, a.rotY + Math.PI / 2, Math.PI / 2],
    mode, lt, buzz, val,
  };
};

/** Signal strength on the phone: one bar when it comes back, more as the Static closes in. */
export const signalVal = (w: World) => {
  const d = Math.hypot(w.stat.pos[0] - w.alex.pos[0], w.stat.pos[2] - w.alex.pos[2]);
  return clamp(1.15 - d / 3.4, 0.2, 1);
};
