import { handheld, keys, vkeys } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, AT_DOOR, head, scared } from "./p2";
import { shots, type World } from "./types";

/** Alex at the front door, facing it. */
export const atDoor = (w: World) => {
  const a = w.alex;
  a.pos = AT_DOOR; a.rotY = 0;
};

/** SCENE 7 (44–52 s): it stops at the front door. "DON'T LET THE OTHER YOU ENTER." */
export const scene7 = (t: number, w: World) => {
  const msg = cue("s7_msg");
  const a = w.alex;
  atDoor(w);
  // his right hand drifts up to the handle by itself… and freezes when the message lands
  const reach = keys(t, [[44.6, 0], [46.5, 1], [48.4, 1], [49.3, 0.25]]);
  a.armR = [-1.25 * reach, -0.18 * reach];
  a.armL = [0, 0.1];
  a.lean = keys(t, [[44.2, 0], [44.6, 0.05], [48.4, 0.05], [49.3, -0.1]]);
  a.headPitch = keys(t, [[44.2, 0.1], [45.5, 0.15], [msg, 0.15], [msg + 0.3, -0.05]]);
  a.headYaw = keys(t, [[msg, 0], [msg + 0.4, 0.5]]);
  const k = ramp(t, msg, msg + 0.2);
  scared(a, 0.55 + 0.45 * k);
  a.face.blink = 0;
  a.face.pupilY = keys(t, [[45, 0.5], [msg, 0.5], [msg + 0.2, -0.3]]);
  w.input = 1 - ramp(t, msg, msg + 0.4);
  w.screen.mode = "chat"; w.lights.monitor = 0.9;
  w.lights.bulb = 0.4; w.lights.doorKey = 0.8;
  w.exposure = 1.85;

  const h = head(a);

  w.cam = shots(t, [
    // his hand rising towards the handle
    [44, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.3, 2.65, 1.55]], [2.5, [2.1, 2.55, 1.85]]]), look: vkeys(lt, [[0, [0.2, 1.4, 3.2]], [2.5, [0.35, 1.25, 3.5]]]), fov: 36, roll: 0 })],
    // the message — his face, from the door side
    [msg - 0.05, (_t, lt) => ({ pos: around(h, 1.05, keys(lt, [[0, 1.55], [3.0, 1.4]]), -0.05), look: [h[0], h[1] - 0.12, h[2]], fov: 36, roll: 0 })],
    // wide, side-on: he pulls his hand back from the door
    [49.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.3, 2.7, 1.4]], [2.4, [2.15, 2.65, 1.6]]]), look: [0.1, 1.35, 3.1], fov: 40, roll: 0 })],
  ]);
  const hh = handheld(t, 0.007, 7);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
