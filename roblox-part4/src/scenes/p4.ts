import { blinkAt, headYawTo, keys, path, yawTo } from "../animations/keys";
import type { Pose } from "../characters/Blocky";
import { L } from "../environments/layout";
import { clamp, cue, easeIn, mulberry32, noise1, ramp, smooth, type V3 } from "../lib/time";
import { talk } from "./lines";
import { scared } from "./p2";
import { grin } from "./p3";
import type { World } from "./types";

/** Part 4 staging. Every actor, light and door is a pure function of absolute time; scenes only add cameras. */

/** ground height: house floor 0, porch deck 0.3, the porch step 0.15, the spawn pad 0.12, the yard 0 */
export const groundAt = (x: number, z: number) => {
  const onPad = Math.abs(x - L.spawn[0]) < 1.05 && Math.abs(z - L.spawn[2]) < 1.05;
  if (onPad) return 0.12;
  if (z < 3.95) return 0;
  if (Math.abs(x) < 2.7 && z < 6.12) return 0.3 * clamp((z - 3.95) / 0.35);
  if (Math.abs(x) < 1.1 && z < 6.7) return z < 6.28 ? 0.3 - 0.15 * smooth(ramp(z, 6.12, 6.28)) : 0.15 - 0.15 * smooth(ramp(z, 6.6, 6.75));
  return 0;
};
const settle = (p: V3): V3 => [p[0], groundAt(p[0], p[2]), p[2]];
/** eye-level head point that follows the ground height */
export const headOf = (a: Pose, dy = 0): V3 => [a.pos[0] + Math.sin(a.rotY) * 0.04, 2.0 + a.pos[1] + dy, a.pos[2] + Math.cos(a.rotY) * 0.04];

export const SPAWN: V3 = [L.spawn[0], 0.12, L.spawn[2]];
/** where Part 3 left him: knocking on his own front door */
export const KNOCK: V3 = [0.1, 0.3, 4.5];
export const BACK: V3 = [0.2, 0.3, 5.1];
/** at the handle (left hand on the knob) */
export const HANDLE: V3 = [-0.08, 0.3, 4.52];
/** face to the glass of the front window, clear of the mullion */
export const GLASS: V3 = [2.7, 0.3, 4.55];
/** where he stops in the yard when the door opens behind him */
export const STOP: V3 = [0.35, 0, 10.55];
/** where the other one stops, between him and the house */
export const CLONE_STOP: V3 = [0.5, 0, 12.6];
const TO_SPAWN = yawTo(GLASS, L.spawn);
type Way = [number, V3][];
/** facing along a path, blended round corners (no snapping at waypoints) */
const facing = (t: number, k: Way) => {
  const tt = clamp(t, k[0][0] + 0.2, k[k.length - 1][0] - 0.2);
  return yawTo(path(tt - 0.18, k).pos, path(tt + 0.18, k).pos);
};

const GLYPHS = "▒▓░#@%&?";
const scramble = (n: number, k: number) => {
  const r = mulberry32(k);
  return Array.from({ length: n }, () => GLYPHS[Math.floor(r() * GLYPHS.length)]).join("");
};
/** his tag: nameless until the respawn, then it decodes back to "Alex" letter by letter */
export const alexTag = (t: number) => {
  const a = cue("s6_respawn") + 0.35, b = cue("s6_name");
  if (t < a) return "▒▒▒▒";
  const k = Math.floor(4 * ramp(t, a, b));
  return k >= 4 ? "Alex" : "Alex".slice(0, k) + scramble(4 - k, Math.floor(t * 30));
};
/** the other one's tag: it wears his name — until the server finds the duplicate */
export const cloneTag = (t: number) => {
  const d = cue("s6_dup");
  if (t < d) return "Alex";
  const f = Math.floor(t * 30);
  const n = mulberry32(f * 7 + 3)();
  const chaos = ramp(t, d, cue("s7_break"));
  if (n < 0.15 + chaos * 0.5) return n < 0.12 ? "ERR0R" : scramble(4, f);
  return n < 0.2 + chaos * 0.6 ? "A" + scramble(1, f) + "e" + scramble(1, f + 1) : "Alex";
};

/** the spawn beam across the film */
export const spawnAt = (t: number) => {
  const beam = cue("s3_beam"), reset = cue("s5_reset"), re = cue("s6_respawn"), leave = cue("s8_leave"), sam = cue("s8_join");
  const pulse = 0.06 * Math.sin(t * 3.1);
  if (t < beam) return 0.12;
  if (t < reset) return keys(t, [[beam, 0.12], [beam + 0.35, 1.25], [beam + 1.3, 0.85]]) + pulse;
  if (t < re) return keys(t, [[reset, 1.9], [reset + 1.0, 0.25], [re - 1.6, 0.25], [re - 0.05, 0.75]]) + (t > re - 1.6 ? noise1(t * 22, 2) * 0.12 : 0);
  if (t < leave) return keys(t, [[re, 2.1], [re + 0.9, 0.9]]) + pulse;
  if (t < sam) return keys(t, [[leave, 0.9], [leave + 0.5, 1.15], [leave + 2.4, 0.6], [leave + 3.3, 0]]);
  return keys(t, [[sam, 0], [sam + 0.25, 0.75], [sam + 1.4, 0.18]]);
};

/** the front door: locked; then it opens for the other one; then it swings shut on its own */
export const doorAt = (t: number) => {
  const o = cue("s4_open"), c = cue("s7_door");
  if (t < c) return keys(t, [[o, 0], [o + 1.3, 1.35]], (x) => 1 - Math.pow(1 - x, 2));
  return keys(t, [[c, 1.35], [c + 0.9, 0.9], [c + 1.25, 0]], easeIn);
};

/** the house dies: interior bulb + monitor, then the porch light */
const dying = (t: number, at: number, on: number) => {
  if (t < at) return on;
  if (t < at + 0.35) return noise1(t * 30, Math.floor(at)) > 0 ? on * 0.8 : 0;
  return 0;
};
export const lightsAt = (t: number, w: World) => {
  const d1 = cue("s7_dark1"), d2 = cue("s7_dark2");
  w.lights.bulb = dying(t, d1, 0.5);
  w.lights.monitor = dying(t, d1, 0.8);
  w.lights.doorKey = dying(t, d1, 0.35);
  w.lights.porch = dying(t, d2, 0.85);
  w.lights.spawn = spawnAt(t);
  w.lights.moon = 0.6;
  w.lights.bedFill = 0;
  w.exposure = 1.4;
  w.fog = 0.06;
  w.clockMinute = 71;
  w.doorAngle = doorAt(t);
  const c = cue("s7_door");
  w.doorRattle = t > c + 1.25 && t < c + 1.55 ? Math.sin(t * 120) * (1 - (t - c - 1.25) / 0.3) : 0;
  w.winEyes = ramp(t, cue("s8_hi") - 0.25, cue("s8_hi") + 0.35);
};

/** Alex across the whole film */
export const alexAt = (t: number, w: World) => {
  const a = w.alex;
  const rattle = cue("s2_rattle"), lock = cue("s2_lock"), win = cue("s2_window"), beam = cue("s3_beam"), walk = cue("s3_walk");
  const open = cue("s4_open"), run = cue("s4_run"), arrive = cue("s4_arrive"), reset = cue("s5_reset"), re = cue("s6_respawn");
  const brk = cue("s7_break"), leave = cue("s8_leave");
  scared(a, 0.75);
  a.face.blink = blinkAt(t, 4);
  a.armL = [0, 0.1]; a.armR = [0, 0.1];
  if (t < 4.9) {
    // he backs away from the door he knocked on
    const p = path(t, [[1.1, KNOCK], [2.3, BACK]], 0.5);
    a.pos = p.pos; a.phase = -p.phase; a.gait = p.speed * 0.3;
    a.rotY = Math.PI;
    a.armR = [-1.35 * (1 - ramp(t, 0.2, 0.9)), -0.12];
    a.headPitch = keys(t, [[2.8, 0], [3.6, -0.16]]);
    a.headYaw = keys(t, [[3.4, 0], [4.0, 0.35], [4.6, -0.2]]);
  } else if (t < win - 0.4) {
    // tries the handle: rattles it — locked
    const p = path(t, [[4.9, BACK], [rattle, HANDLE]], 0.5);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.3;
    a.rotY = Math.PI;
    const grab = ramp(t, rattle - 0.3, rattle) * (1 - ramp(t, lock + 0.45, lock + 0.8));
    a.armL = [-0.92 * grab + Math.sin(t * 38) * 0.05 * grab * (t < lock ? 1 : 0), -0.18 * grab + 0.1];
    a.lean = 0.06 * grab;
    scared(a, t < lock ? 0.7 : 1);
  } else if (t < 12.25) {
    // to the window: face to the glass, hands on it. The room is empty.
    const k: Way = [[win - 0.4, HANDLE], [win + 0.3, [1.4, 0.3, 4.95]], [win + 1.1, GLASS]];
    const p = path(t, k, 0.6);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.4;
    const h = facing(t, k);
    a.rotY = t < win + 1.1 ? keys(t, [[win - 0.4, Math.PI], [win - 0.1, h], [win + 0.8, h], [win + 1.2, Math.PI]]) : Math.PI;
    const hands = ramp(t, win + 1.0, win + 1.4) * (1 - ramp(t, 11.3, 11.7));
    a.armL = [-1.3 * hands, -0.12 * hands + 0.1]; a.armR = [-1.3 * hands, -0.12 * hands + 0.1];
    a.lean = 0.08 * hands;
    a.headYaw = keys(t, [[win + 1.4, 0], [win + 2.0, -0.25], [win + 2.8, 0.25], [win + 3.4, 0]]);
    scared(a, 0.9);
  } else if (t < walk) {
    // he turns round: in the yard, the spawn point he first joined at is glowing
    a.pos = GLASS;
    a.rotY = keys(t, [[12.25, Math.PI], [beam + 0.55, Math.PI + 0.6], [beam + 1.1, 2 * Math.PI + TO_SPAWN]]);
    a.headPitch = keys(t, [[beam + 0.9, 0], [beam + 1.4, -0.1]]);
    scared(a, keys(t, [[beam, 0.9], [beam + 1.2, 0.35]]));
    a.face.blink = 0;
    a.face.pupilScale = 1.05;
  } else if (t < run) {
    // he walks to it — until the door opens behind him, and he looks back
    const k: Way = [[walk, GLASS], [walk + 1.5, [1.2, 0.3, 5.35]], [walk + 2.2, [0.5, 0.3, 6.05]], [walk + 2.55, [0.38, 0.15, 6.45]], [walk + 2.95, [0.34, 0, 6.95]], [open + 0.1, STOP]];
    const p = path(t, k, 0.7);
    a.pos = settle(p.pos); a.phase = p.phase; a.gait = p.speed * 0.5;
    const back = Math.PI - 0.35;
    const h = facing(Math.min(t, open + 0.3), k);
    a.rotY = t < open + 0.3 ? keys(t, [[walk, TO_SPAWN], [walk + 0.4, h]]) + 2 * Math.PI : keys(t, [[open + 0.3, 2 * Math.PI + h], [open + 1.0, back + Math.PI * 2]]);
    a.headYaw = t > open + 0.05 ? keys(t, [[open + 0.05, 0], [open + 0.5, 0.9], [open + 1.0, 0.2]]) : 0;
    scared(a, t < open ? 0.4 : 1);
    a.face.blink = t > open ? 0 : a.face.blink;
  } else if (t < reset) {
    // he runs for the spawn, then turns on the pad to face it
    const p = path(t, [[run, STOP], [run + 0.45, [0.3, 0, 11.4]], [arrive, SPAWN]], 0.95);
    a.pos = settle(p.pos); a.phase = p.phase; a.gait = p.speed;
    const fwd = 2 * Math.PI + Math.atan2(SPAWN[0] - STOP[0], SPAWN[2] - STOP[2]);
    a.rotY = keys(t, [[run, Math.PI - 0.35 + 2 * Math.PI], [run + 0.35, fwd], [arrive - 0.2, fwd], [arrive + 0.5, 3 * Math.PI]]);
    a.armL = [-0.25 * p.speed, 0.1]; a.armR = [-0.25 * p.speed, 0.1];
    a.breath = t * (t > arrive ? 6.5 : 2.4);
    scared(a, 1);
    a.face.blink = 0;
    a.headPitch = t > arrive + 0.5 ? keys(t, [[29.7, 0], [30.2, 0.08]]) : 0;
  } else if (t < re) {
    a.visible = false; // the reset: he is the cubes now
  } else if (t < leave) {
    // he drops back in at the spawn, with his name. There can only be one.
    const land = easeIn(ramp(t, re, re + 0.45));
    a.pos = [SPAWN[0], SPAWN[1] + (1 - land) * 1.0, SPAWN[2]];
    a.rotY = Math.PI;
    a.armL = [-0.15 * (1 - land), 0.35 * (1 - land) + 0.1]; a.armR = [-0.15 * (1 - land), 0.35 * (1 - land) + 0.1];
    const c = CLONE_STOP;
    scared(a, keys(t, [[re, 0.2], [cue("s6_name"), 0.15], [cue("s6_dup"), 0.6], [brk, 1], [brk + 1.4, 0.55], [50, 0.45]]));
    a.face.eyeOpen = keys(t, [[re + 0.4, 0.9], [re + 0.8, 1.05]]);
    a.headPitch = keys(t, [[cue("s6_name") - 0.6, 0], [cue("s6_name") - 0.2, -0.32], [cue("s6_name") + 0.9, -0.32], [cue("s6_name") + 1.3, 0]]);
    a.headYaw = t < cue("s6_dup") ? 0 : keys(t, [[cue("s6_dup"), 0], [cue("s6_dup") + 0.4, headYawTo(SPAWN, Math.PI, c)]]);
    // flinch as it breaks apart
    const fl = ramp(t, brk - 0.05, brk + 0.15) * (1 - ramp(t, brk + 0.9, brk + 1.5));
    a.armL = [a.armL[0] - 1.1 * fl, a.armL[1] + 0.2 * fl]; a.armR = [a.armR[0] - 0.4 * fl, a.armR[1]];
    a.lean = -0.1 * fl;
    a.breath = t * 3.2;
    // last look at the house, eyes close before he goes
    if (t > 51.6) {
      a.face.blink = keys(t, [[leave - 0.5, 0], [leave - 0.15, 0.85]]);
      a.headPitch = keys(t, [[51.6, 0], [52.4, -0.06]]);
    }
  } else {
    a.visible = false; // he left the server
  }
  w.tags.alex = a.visible ? 1 : 0;
  w.tagText = alexTag(t);
  // voxel break-ups that belong to him
  if (t >= reset && t < reset + 3.4) w.shatter.a = { age: t - reset, origin: SPAWN, rotY: Math.PI, mode: "burst", seed: 11 };
  else if (t >= leave) w.shatter.a = { age: t - leave, origin: SPAWN, rotY: Math.PI, mode: "rise", seed: 23 };
};

const HALL: V3 = [0.45, 0, 2.5];
const PORCH_C: V3 = [0.15, 0.3, 4.65];
const OUT_AT = 25.9;
/** the other one across the film */
export const cloneAt = (t: number, w: World) => {
  const c = w.clone;
  const open = cue("s4_open"), speak = cue("s4_speak"), dup = cue("s6_dup"), re = cue("s6_respawn"), brk = cue("s7_break"), reset = cue("s5_reset");
  c.visible = t > open - 0.05 && t < brk;
  grin(c, 1);
  c.armL = [0, 0.05]; c.armR = [0, 0.05];
  if (t < OUT_AT) {
    // standing in the lit hall behind the opening door (clear of its swing), then out onto the porch
    const p = path(t, [[speak + 1.55, HALL], [OUT_AT, PORCH_C]], 0.55);
    c.pos = settle(p.pos); c.phase = p.phase; c.gait = p.speed * 0.4;
    c.rotY = yawTo(c.pos, w.alex.pos);
    c.headRoll = -0.16;
    const m = talk(t, "4_1");
    if (m > 0) { c.face.mouth = "o"; c.face.mouthOpen = 0.18 + 0.5 * m; c.face.smile = 0.5; }
  } else {
    // it follows him — slow, never running — and stops between him and the house
    const p = path(t, [[OUT_AT, PORCH_C], [OUT_AT + 1.15, [0.3, 0.3, 6.0]], [OUT_AT + 1.55, [0.36, 0.15, 6.45]], [OUT_AT + 2.0, [0.4, 0, 7.0]], [reset + 0.25, CLONE_STOP]], 0.6);
    c.pos = settle(p.pos); c.phase = p.phase; c.gait = p.speed * 0.4;
    c.rotY = yawTo(c.pos, SPAWN);
    // the reset: it stops, tilts its head at the empty pad; the grin slips — then comes back when he does
    const lost = ramp(t, reset + 0.3, reset + 1.0) * (1 - ramp(t, re + 0.2, re + 0.8));
    c.headRoll = -0.16 - 0.3 * lost;
    c.face.smile = 1 - 0.8 * lost;
    if (lost > 0.5) c.face.mouth = "neutral";
    // the duplicate: it starts to come apart
    if (t > dup) {
      const k = ramp(t, dup, brk);
      const f = Math.floor(t * 30);
      const r = mulberry32(f * 13 + 5);
      const jit = (r() - 0.5) * 0.22 * (0.3 + k);
      c.pos = [c.pos[0] + jit, c.pos[1], c.pos[2] + (r() - 0.5) * 0.06 * k];
      c.headRoll += (r() - 0.5) * 0.5 * k;
      c.headYaw = (r() - 0.5) * 0.3 * k;
      if (r() < 0.05 + 0.22 * k && t - dup > 0.2) c.visible = false;
      const m = talk(t, "7_0");
      if (m > 0) { c.face.mouth = "grin"; c.face.mouthOpen = 0.2 + 0.4 * m; }
    }
  }
  w.tags.clone = c.visible ? 1 : 0;
  w.cloneTag = cloneTag(t);
  if (t >= brk && t < brk + 2.4) w.shatter.b = { age: t - brk, origin: CLONE_STOP, rotY: yawTo(CLONE_STOP, SPAWN), mode: "static", seed: 37 };
};

/** run the whole staging for a frame */
export const stage = (t: number, w: World) => {
  lightsAt(t, w);
  alexAt(t, w);
  cloneAt(t, w);
};
