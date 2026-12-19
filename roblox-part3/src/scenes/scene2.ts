import { handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { talk } from "./lines";
import { around, scared } from "./p2";
import { bulbAt, CLONE_DARK, CLONE_LIGHT, grin, headOf, START, START_YAW } from "./p3";
import { shots, type World } from "./types";

/** the other one walking out of the dark doorway (shared with scene 3) */
export const cloneEmerges = (t: number, w: World) => {
  const s2 = cue("s2_step");
  const c = w.clone;
  c.visible = t >= s2;
  const p = path(t, [[s2 + 0.3, CLONE_DARK], [8.0, CLONE_LIGHT]], 0.6);
  c.pos = p.pos; c.phase = p.phase; c.gait = p.speed * 0.3; c.rotY = yawTo(c.pos, START);
  grin(c, keys(t, [[8.4, 0.55], [9.5, 1]]));
  c.armL = [0, 0.06]; c.armR = [0, 0.06];
  c.headRoll = keys(t, [[8.0, 0], [9.8, -0.17]]);
};

/** SCENE 2 (5–12 s): it steps into the light. It's him. "You're not supposed to be inside." */
export const scene2 = (t: number, w: World) => {
  const s2 = cue("s2_step"), sp = cue("s2_speak");
  const a = w.alex;
  a.pos = START; a.rotY = START_YAW;
  scared(a, 1);
  a.face.blink = 0;
  a.armL = [-0.2, 0.15]; a.armR = [-0.2, 0.15];
  a.headRoll = 0.012 * Math.sin(t * 29);
  w.bedDoorAngle = keys(t, [[s2, 0.95], [s2 + 0.9, 1.45]]);
  w.darkEyes = 1 - ramp(t, s2, s2 + 0.1);
  cloneEmerges(t, w);
  const c = w.clone;
  c.face.mouthOpen = 0.18 + 0.55 * talk(t, "2_2");
  w.tags.clone = ramp(t, 6.4, 6.7);
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.55; w.lights.monitor = 0.8;
  w.lights.bedFill = 1 + 1.8 * ramp(t, s2 + 0.25, s2 + 0.9);
  w.exposure = 1.9;

  const h = headOf(a), ch = headOf(c);
  w.cam = shots(t, [
    // past his shoulder, down the room: something comes out of the dark doorway
    [5, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.55, 2.05, 1.0]], [2.6, [0.5, 2.0, 0.45]]]), look: [0.22, 1.75, -2.6], fov: 34, roll: 0 })],
    // it is him: same hoodie, same face — but that grin
    [7.6, (_t, lt) => ({ pos: around(ch, 0.12, keys(lt, [[0, 2.1], [3.0, 1.6]]), -0.03), look: [ch[0], ch[1] - 0.06, ch[2]], fov: 30, roll: 0 })],
    // his face
    [10.6, (_t, lt) => ({ pos: around(h, a.rotY, keys(lt, [[0, 1.6], [1.4, 1.45]]), -0.02), look: [h[0], h[1] - 0.08, h[2]], fov: 32, roll: 0 })],
  ]);
  void sp;
  const hh = handheld(t, 0.006, 3);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
