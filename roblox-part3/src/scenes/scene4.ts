import { handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, scared } from "./p2";
import { BACK_ON_DOOR, bulbAt, CLONE_CLOSE, CLONE_NEAR, grin, headOf } from "./p3";
import { backAway } from "./scene3";
import { shots, type World } from "./types";

/** SCENE 4 (20–28 s): his back hits the front door. The rule. It keeps coming. */
export const scene4 = (t: number, w: World) => {
  const hit = cue("s4_hit"), rule = cue("s4_rule");
  const a = w.alex;
  backAway(t, w);
  scared(a, 1);
  a.face.blink = 0;
  a.lean = keys(t, [[hit - 0.05, 0], [hit + 0.08, -0.1], [hit + 0.5, -0.05]]);
  a.armL = [0.25, 0.25]; a.armR = [0.25, 0.25]; // palms back against the door
  a.headPitch = keys(t, [[rule, 0], [rule + 0.4, -0.25], [25.0, -0.25], [25.4, 0]]); // looks up at the clock
  const c = w.clone;
  c.visible = true;
  const p = path(t, [[25.3, CLONE_NEAR], [27.8, CLONE_CLOSE]], 0.55);
  c.pos = p.pos; c.phase = p.phase; c.gait = p.speed * 0.3;
  c.rotY = yawTo(c.pos, BACK_ON_DOOR);
  grin(c, 1);
  c.headRoll = keys(t, [[25.6, -0.17], [27.4, -0.3]]);
  c.armL = [0, 0.05]; c.armR = [0, 0.05];
  w.tags.clone = 1;
  w.bedDoorAngle = 1.45;
  w.doorRattle = t > hit && t < hit + 0.25 ? 1 - (t - hit) / 0.25 : 0;
  w.clockMinute = 67;
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.7; w.lights.monitor = 0.8;
  w.exposure = 2.2;

  const h = headOf(a), ch = headOf(c);
  w.cam = shots(t, [
    // side-on: he backs into the door
    [20, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.05, 2.1, 2.6]], [2.3, [1.85, 2.05, 2.85]]]), look: [0.15, 1.6, 3.4], fov: 38, roll: 0 })],
    // tilt up to the clock over the door: 12:07 — after midnight
    [rule, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.4, 2.1, 1.75]], [3.0, [0.35, 2.15, 1.95]]]), look: vkeys(lt, [[0, [0.12, 2.05, 3.5]], [1.2, [0.02, 2.75, 3.85]], [3.0, [0.0, 2.85, 3.87]]]), fov: 34, roll: 0 })],
    // his eyes: it is right there, head tilted, grinning
    [25.3, (_t, lt) => ({ pos: [h[0] + 0.05, h[1] - 0.02, h[2] - 0.12 - lt * 0.05], look: [ch[0], ch[1] - 0.05, ch[2]], fov: keys(lt, [[0, 34], [2.7, 28]]), roll: 0.02 })],
  ]);
  // in the POV shot we are behind his eyes
  if (t >= 25.3) a.visible = false;
  void around; void ramp;
  const sh = t > hit && t < hit + 0.3 ? 0.03 : 0.006;
  const hh = handheld(t, sh, 5);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
