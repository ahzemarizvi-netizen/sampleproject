import { handheld, keys, path, vkeys } from "../animations/keys";
import { cue, noise1, ramp } from "../lib/time";
import { around, AT_DESK, AT_DOOR, head, scared } from "./p2";
import { atDesk } from "./scene3";
import { shots, type World } from "./types";

/** SCENE 6 (36–44 s): his character starts walking to the front door — by itself. */
export const scene6 = (t: number, w: World) => {
  const mv = cue("s6_move"), arrive = cue("s6_arrive");
  const a = w.alex;
  const go = mv + 0.9;
  if (t < go) {
    atDesk(w);
    // a jolt: the body turns away from the desk on its own
    a.rotY = keys(t, [[mv, Math.PI], [go, 0.5]]);
    a.lean = keys(t, [[mv, 0.1], [mv + 0.2, -0.12], [go, 0]]);
    a.armL = [keys(t, [[mv, -0.95], [go, -0.1]]), 0.2]; a.armR = [keys(t, [[mv, -0.95], [go, -0.1]]), 0.2];
  } else {
    const p = path(t, [[go, AT_DESK], [39.4, [-2.7, 0, 0.3]], [42.0, [-0.9, 0, 2.2]], [arrive, AT_DOOR]], 0.75);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.45; a.rotY = t < go + 0.3 ? keys(t, [[go, 0.5], [go + 0.3, p.heading]]) : p.heading;
    // the legs walk; the rest of him fights it
    const fight = Math.sin(t * 5.3) * 0.5 + noise1(t * 3, 4) * 0.4;
    a.armL = [-0.9 + 0.5 * fight, 0.35 + 0.15 * Math.sin(t * 4)]; a.armR = [-0.9 - 0.5 * fight, 0.35 + 0.15 * Math.cos(t * 4)];
    a.lean = -0.14;
    a.headPitch = keys(t, [[go, 0.35], [39.0, 0.4], [39.6, -0.05], [41.0, -0.05], [41.6, 0.3]]);
    a.headYaw = keys(t, [[39.6, 0], [40.1, 0.9], [41.0, 0.9], [41.5, 0]]);
  }
  scared(a, 0.7 + 0.3 * ramp(t, mv, mv + 0.2));
  a.face.mouth = "worried"; a.face.mouthOpen = 0.35;
  a.face.blink = 0;
  a.face.pupilY = keys(t, [[go, 0.6], [39.5, 0.6], [39.7, 0], [41.3, 0], [41.6, 0.5]]);
  w.input = ramp(t, mv + 0.3, mv + 0.6);
  w.screen.mode = "sender"; w.screen.t = 3; w.lights.monitor = 1.2;
  w.lights.bulb = 0.32;
  w.exposure = 1.8;

  const h = head(a);
  w.cam = shots(t, [
    // medium at the desk: his body jerks away from the screen
    [36, (_t, lt) => ({ pos: vkeys(lt, [[0, [-2.2, 2.0, -0.4]], [2.5, [-2.1, 1.95, 0.0]]]), look: [a.pos[0], 1.5, a.pos[2]], fov: 40, roll: 0 })],
    // low frontal tracking: he walks at us, staring down at his own legs
    [38.4, (_t, lt) => ({ pos: [a.pos[0] + 0.9 + lt * 0.05, 1.25, Math.min(a.pos[2] + 2.7, 3.65)], look: [a.pos[0], 1.55, a.pos[2]], fov: 40, roll: 0.03 })],
    // behind him: the front door getting closer
    [41.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [-3.4, 2.35, -0.7]], [2.6, [-2.5, 2.3, 0.2]]]), look: [0.1, 1.4, 3.9], fov: 38, roll: 0 })],
  ]);
  void around; void h;
  const hh = handheld(t, 0.012, 6);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
