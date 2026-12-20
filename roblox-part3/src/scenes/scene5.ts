import { handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { scared } from "./p2";
import { BACK_ON_DOOR, bulbAt, BY_HANDLE, CLONE_CLOSE, grin, headOf, onFloor, PORCH } from "./p3";
import { shots, type World } from "./types";

/** the front door during/after he opens it (scenes 5–6) */
export const frontDoor = (t: number) => keys(t, [[cue("s5_open"), 0], [cue("s5_open") + 1.4, 1.35]], (x) => 1 - Math.pow(1 - x, 2));

/** Alex: to the handle, then out through the open door (scenes 5–6) */
export const alexOut = (t: number, w: World) => {
  const reach = cue("s5_reach"), open = cue("s5_open");
  const a = w.alex;
  if (t < reach) { a.pos = BACK_ON_DOOR; a.rotY = Math.PI - 0.08; return; }
  if (t < open + 1.6) {
    const p = path(t, [[reach, BACK_ON_DOOR], [reach + 0.9, BY_HANDLE]], 0.5);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.3;
    a.rotY = keys(t, [[reach, Math.PI - 0.08], [reach + 0.7, -0.45]]);
    return;
  }
  const p = path(t, [[open + 1.6, BY_HANDLE], [open + 2.5, [0.3, 0, 3.55]], [open + 3.3, [0.15, 0, 4.35]], [36.4, PORCH]], 0.7);
  a.pos = onFloor(p.pos); a.phase = p.phase; a.gait = p.speed * 0.45;
  a.rotY = t < open + 1.9 ? keys(t, [[open + 1.6, -0.45], [open + 1.9, p.heading]]) : p.heading;
};

/** SCENE 5 (28–36 s): it's right in front of him. He breaks the rule: he opens the front door. */
export const scene5 = (t: number, w: World) => {
  const reach = cue("s5_reach"), open = cue("s5_open");
  const a = w.alex;
  alexOut(t, w);
  scared(a, 1);
  a.face.blink = 0;
  const grab = ramp(t, reach + 0.6, reach + 1.0) * (1 - ramp(t, open + 1.3, open + 1.6));
  a.armL = [-1.25 * grab + 0.25 * (1 - grab) * (t < reach ? 1 : 0), -0.25 * grab + 0.2];
  a.armR = t < reach ? [0.25, 0.25] : [-0.2, 0.15];
  a.headYaw = t > reach + 0.9 && t < open + 1.4 ? keys(t, [[reach + 0.9, 0], [reach + 1.2, 1.1], [open - 0.2, 1.1], [open + 0.1, 0]]) : 0; // a look back over his shoulder
  const c = w.clone;
  c.visible = true;
  const cp = path(t, [[35.5, CLONE_CLOSE], [37.0, [0.2, 0, 2.5]]], 0.55);
  c.pos = cp.pos; c.phase = cp.phase; c.gait = cp.speed * 0.3;
  c.rotY = yawTo(c.pos, a.pos);
  grin(c, 1);
  c.headRoll = -0.3 + 0.1 * ramp(t, 29, 30);
  c.armL = [0, 0.05]; c.armR = [0, 0.05];
  w.tags.clone = 1;
  w.bedDoorAngle = 1.45;
  w.doorAngle = t < open ? (t > open - 0.25 ? 0.02 * Math.sin(t * 80) : 0) : keys(t, [[open, 0], [open + 1.4, 1.35]], (x) => 1 - Math.pow(1 - x, 2));
  w.clockMinute = 67;
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.7; w.lights.monitor = 0.8;
  w.fog = 0.045 + 0.02 * ramp(t, open, open + 2);
  w.exposure = 2.1;

  const h = headOf(a);
  w.cam = shots(t, [
    // wide, side-on: it is right in front of him
    [28, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.05, 2.45, 2.5]], [2.1, [2.9, 2.4, 2.55]]]), look: [0.15, 1.65, 2.55], fov: 56, roll: 0 })],
    // he turns his back on it and grabs the handle
    [reach, (_t, lt) => ({ pos: vkeys(lt, [[0, [-0.95, 1.95, 2.2]], [1.7, [-0.85, 1.9, 2.35]]]), look: vkeys(lt, [[0, [0.85, 1.55, 3.4]], [1.7, [0.75, 1.35, 3.6]]]), fov: 38, roll: 0 })],
    // from behind it: the door swings open on the fog and the moonlight, and he walks out
    [open, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.95, 2.5, -0.1]], [4.2, [0.9, 2.45, 0.25]]]), look: [0.2, 1.6, 4.2], fov: 40, roll: 0 })],
  ]);
  void h;
  const hh = handheld(t, 0.006, 6);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
