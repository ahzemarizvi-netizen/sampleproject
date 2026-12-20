import { handheld, keys, path, vkeys } from "../animations/keys";
import { C, CORRIDOR_MID_X } from "../environments/Corridor";
import { cue, ramp } from "../lib/time";
import { around, headPos, standing } from "./base";
import { HIDE, HIDE_YAW, hiding } from "./scene4";
import { shots, type World } from "./types";

/** Static walking along the corridor: passes the alcove exactly at stepsReal. */
export const staticWalk = (t: number, w: World) => {
  const sr = cue("stepsReal");
  const s = w.stat;
  const p = path(t, [[44.6, [CORRIDOR_MID_X + 0.15, 0, 3.2]], [48.0, [CORRIDOR_MID_X + 0.2, 0, 8.0]], [50.2, [CORRIDOR_MID_X + 0.2, 0, 10.3]], [52.6, [CORRIDOR_MID_X, 0, 12.6]]], 1.1);
  s.pos = p.pos; s.phase = p.phase; s.gait = p.speed * 0.55; s.rotY = p.heading;
  s.visible = t > 44.5 && t < 52.9;
  s.glitch = 0.2 + 0.4 * ramp(t, 52.2, 52.8);
  s.dissolve = ramp(t, 52.1, 52.9);
  s.reach = 0.1;
  s.headYaw = keys(t, [[sr - 0.9, 0], [sr - 0.2, 0.55], [sr + 0.5, 0.55], [sr + 1.1, 0]]);
  s.headPitch = 0.08;
  s.eyes = 1;
  w.lights.staticGlow = s.visible ? 1 - s.dissolve : 0;
};

/** 41–53 s — footsteps from ten seconds ahead. Ten seconds to stay still. It walks right past him. */
export const scene5 = (t: number, w: World) => {
  const sr = cue("stepsReal");
  standing(w);
  w.doorOpen = 1; w.crack = 1; w.window = 0.12;
  hiding(w, t);
  const a = w.alex;
  const near = ramp(t, sr - 1.4, sr - 0.3) * (1 - ramp(t, sr + 0.8, sr + 1.8));
  a.face.eyeOpen = 1.5 + 0.1 * near;
  a.face.pupilScale = 0.5;
  a.face.pupilX = keys(t, [[41, 0.7], [45, 0.7], [47, 0.3], [sr - 0.5, 0.9], [sr + 0.6, -0.7], [51.5, -0.5]]);
  a.face.blink = t > 50.6 ? a.face.blink : 0;
  a.headYaw = keys(t, [[45, 0], [47, 0.2], [sr + 1.5, 0.2], [51.6, -0.25]]);
  if (t > 51.2) { a.face.mouth = "o"; a.face.mouthOpen = keys(t, [[51.2, 0], [51.7, 0.35]]); }
  staticWalk(t, w);
  w.echo = { strength: 0, color: "#ff3b6b" };

  const h = headPos(w);
  w.cam = shots(t, [
    [41, (_t, lt) => ({ pos: around(h, HIDE_YAW + 0.3, keys(lt, [[0, 2.35], [4.0, 2.15]], (x) => x), -0.02), look: [h[0], h[1] - 0.1, h[2]], fov: 28, roll: keys(lt, [[0, 0], [4, 0.03]]) })],
    // down the hall from beyond the alcove: it comes towards us, and passes him
    [45.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [C.x0 + 0.2, 2.0, 11.6]], [5.3, [C.x0 + 0.3, 1.95, 11.3]]]), look: [HIDE[0] - 0.8, 1.7, HIDE[2] - 0.25], fov: 46, roll: 0 })],
    // walking away, towards the moonlit window — and gone
    [50.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [C.x1 - 0.25, 1.9, HIDE[2] - 0.6]], [2.7, [C.x1 - 0.35, 1.85, HIDE[2] - 0.3]]]), look: vkeys(lt, [[0, [CORRIDOR_MID_X, 1.7, 12.0]], [2.7, [CORRIDOR_MID_X, 1.6, 13.0]]]), fov: 36, roll: 0 })],
  ]);
  const hh = handheld(t, 0.007, 6);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
