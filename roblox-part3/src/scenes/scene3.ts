import { handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, scared } from "./p2";
import { BACK_ON_DOOR, bulbAt, CLONE_LIGHT, CLONE_NEAR, grin, headOf, START, START_YAW } from "./p3";
import { shots, type World } from "./types";

/** Alex backing away to the front door (scenes 3–4) */
export const backAway = (t: number, w: World) => {
  const a = w.alex;
  const p = path(t, [[17.8, START], [20.75, BACK_ON_DOOR]], 0.55);
  a.pos = p.pos; a.rotY = START_YAW; a.phase = -p.phase; a.gait = p.speed * 0.3;
};

/** the other one, walking slowly down the room (scenes 3–4) */
export const cloneApproach = (t: number, w: World) => {
  const c = w.clone;
  c.visible = true;
  const p = path(t, [[cue("s3_walk"), CLONE_LIGHT], [17.6, CLONE_NEAR]], 0.55);
  c.pos = p.pos; c.phase = p.phase; c.gait = p.speed * 0.32;
  c.rotY = yawTo(c.pos, w.alex.pos);
  grin(c, 1);
  c.armL = [0, 0.05]; c.armR = [0, 0.05];
  c.headRoll = -0.17;
};

/** SCENE 3 (12–20 s): it walks towards him; with every step a light dies. */
export const scene3 = (t: number, w: World) => {
  const o1 = cue("s3_off1"), o3 = cue("s3_off3");
  const a = w.alex;
  backAway(t, w);
  scared(a, 1);
  a.face.blink = 0;
  a.face.pupilY = keys(t, [[15.4, 0], [15.6, -0.6], [17.4, -0.6], [17.7, 0]]); // eyes flick up to the dying bulb
  a.armL = [-0.35, 0.2]; a.armR = [-0.35, 0.2];
  cloneApproach(t, w);
  w.bedDoorAngle = 1.45;
  w.tags.clone = 1;
  w.lights.bulb = bulbAt(t);
  w.lights.doorKey = keys(t, [[o1, 0.55], [o3 + 0.3, 0.38]]);
  w.lights.monitor = 0.8;
  w.exposure = keys(t, [[o1, 1.9], [o3 + 0.3, 2.2]]);

  const h = headOf(a), c = w.clone, ch = headOf(c);
  w.cam = shots(t, [
    // low, in front of it, backing away as it walks
    [12, (_t, lt) => ({ pos: [c.pos[0] + 0.3, 1.2, c.pos[2] + keys(lt, [[0, 2.5], [2.6, 2.2]])], look: [ch[0], ch[1] - 0.15, ch[2]], fov: 38, roll: 0 })],
    // wide from the side: it walks under the bulb as the lights go out one by one
    [14.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.75, 2.45, 2.9]], [3.0, [2.6, 2.4, 2.6]]]), look: [0.25, 2.0, 0.2], fov: 44, roll: 0 })],
    // his face in the near-dark
    [17.6, (_t, lt) => ({ pos: around(h, a.rotY, keys(lt, [[0, 1.65], [2.4, 1.45]]), -0.02), look: [h[0], h[1] - 0.08, h[2]], fov: 32, roll: 0 })],
  ]);
  void ramp;
  const hh = handheld(t, 0.006, 4);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
