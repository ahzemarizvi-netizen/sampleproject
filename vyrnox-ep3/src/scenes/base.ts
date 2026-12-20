import { blinkAt } from "../animations/keys";
import type { Pose } from "../characters/Blocky";
import { R } from "../environments/layout";
import { noise1, type V3 } from "../lib/time";
import { staticPose } from "../characters/StaticBeing";
import { pose, type World } from "./types";

export const SEAT_Y = -0.09;
/** Alex seated in the gaming chair, facing the chair's direction. */
export const seated = (w: World, t: number) => {
  const a = w.alex;
  a.pos = [R.chair[0], SEAT_Y, R.chair[2]];
  a.rotY = w.chairRot;
  a.sit = 1;
  a.armL = [-0.55, 0.12];
  a.armR = [-0.55, 0.12];
  a.face.blink = blinkAt(t, 1);
};
/** Centre of a Blocky's head, including the upper-body lean. */
export const headOf = (p: Pose): V3 => {
  const f = 1.18 * Math.sin(p.lean);
  return [p.pos[0] + Math.sin(p.rotY) * f, p.pos[1] + 0.82 + 1.18 * Math.cos(p.lean), p.pos[2] + Math.cos(p.rotY) * f];
};
export const headPos = (w: World): V3 => headOf(w.alex);

export const baseWorld = (t: number): World => {
  const flick = (i: number) => (noise1(t * 7 + i * 13, i) > -0.55 ? 1 : 0.15) * (0.75 + 0.25 * noise1(t * 23, i + 5));
  const w: World = {
    cam: { pos: [2, 1.8, 2], look: [1.4, 1.4, -2], fov: 38, roll: 0 },
    exposure: 1.55,
    alex: pose({ breath: t * 3.0 }),
    future: pose({ visible: false }, { glow: 1, eerie: 1 }),
    mom: pose({ visible: false, breath: t * 2.0 }, { lashes: 1, lips: "#a8325a" }),
    stat: staticPose(),
    statClock: t,
    chairRot: Math.PI,
    doorOpen: 0,
    neon: 0.14,
    window: 0.5,
    crack: 0,
    cityWake: 0,
    holo: { mode: "off", lt: 0, alpha: 0 },
    echo: { strength: 0, color: "#b26bff" },
    phone: { pos: R.phoneRest, rot: [-Math.PI / 2, 0, 0.3], mode: "off", lt: 0, buzz: 0 },
    mug: { pos: R.mugRest, rot: [0, 0.6, 0] },
    lights: { key: 0.2, red: 1, futureGlow: 0, corridor: [0, 1, 2, 3].map(flick), staticGlow: 0, power: 0, burst: 0 },
  };
  seated(w, t);
  return w;
};
/** Camera position orbiting a point: world yaw (0 = +z), distance, height offset. */
export const around = (p: V3, yaw: number, dist: number, dy = 0): V3 => [p[0] + Math.sin(yaw) * dist, p[1] + dy, p[2] + Math.cos(yaw) * dist];

/** Forward kinematics of Blocky's hand (matches the rig in Blocky.tsx; ignores the tiny breathing bob). side -1 = left, 1 = right. */
export const handPos = (p: Pose, side: -1 | 1, reach = 0.72): V3 => {
  const arm = side < 0 ? p.armL : p.armR;
  const swing = Math.sin(p.phase) * (0.25 + p.gait * 0.85);
  const ax = -side * swing + arm[0];
  const az = side * (0.05 + arm[1]);
  // hand centre (0,-0.72,0) through Rz then Rx
  let x = reach * Math.sin(az), y = -reach * Math.cos(az), z = 0;
  [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
  // shoulder offset, then the lean (Rx) of the upper body
  x += side * 0.6; y += 0.76;
  const lean = p.lean + p.gait * 0.18;
  [y, z] = [y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean)];
  y += 0.82;
  // body yaw
  const c = Math.cos(p.rotY), s = Math.sin(p.rotY);
  return [p.pos[0] + x * c + z * s, p.pos[1] + y, p.pos[2] - x * s + z * c];
};
/** Midpoint between both hands, nudged forward/up: where a held phone sits. */
export const heldPhone = (p: Pose, fwd = 0.1, up = 0.2): V3 => {
  const l = handPos(p, -1), r = handPos(p, 1);
  return [(l[0] + r[0]) / 2 + Math.sin(p.rotY) * fwd, (l[1] + r[1]) / 2 + up, (l[2] + r[2]) / 2 + Math.cos(p.rotY) * fwd];
};
/** Alex's-eye insert on a phone: camera a short way out along the screen normal (Euler YXZ). */
export const phonePov = (pos: V3, rot: V3, dist = 0.3, lift = 0.03): V3 => {
  const [p, y] = [rot[0], rot[1]];
  const n: V3 = [Math.cos(p) * Math.sin(y), -Math.sin(p), Math.cos(p) * Math.cos(y)];
  return [pos[0] + n[0] * dist, pos[1] + n[1] * dist + lift, pos[2] + n[2] * dist];
};

/** Alex on his feet (default arms down). */
export const standing = (w: World) => {
  const a = w.alex;
  a.sit = 0;
  a.armL = [0.05, 0.05];
  a.armR = [0.05, 0.05];
};
/** Where Future Alex stood at the end of Episode 1: right behind the chair. */
export const FUTURE_POS: V3 = [R.chair[0] - 0.8, 0, R.chair[2] + 1.0];
export const WINDOW_C: V3 = [-R.x, 1.75, (R.window.z0 + R.window.z1) / 2];
export const DOOR_C: V3 = [R.x, 0, (R.door.z0 + R.door.z1) / 2];
/** The Static outside the window, hands on the glass. */
export const STATIC_WINDOW: V3 = [-5.55, -0.35, 1.15];
