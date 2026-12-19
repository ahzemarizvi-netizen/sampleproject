import { handheld, keys, vkeys } from "../animations/keys";
import { noise1, ramp } from "../lib/time";
import { around, BED_DOOR, scared } from "./p2";
import { bulbAt, headOf, START, START_YAW } from "./p3";
import { shots, type World } from "./types";

/** SCENE 1 (0–5 s): straight out of Part 2 — the bedroom door is open. Two pale eyes. His face. */
export const scene1 = (t: number, w: World) => {
  const a = w.alex;
  a.pos = START; a.rotY = START_YAW;
  scared(a, 1);
  a.face.blink = 0;
  a.face.pupilX = keys(t, [[1.9, 0.15], [3.6, -0.1]]);
  a.headRoll = 0.012 * Math.sin(t * 29);
  a.armL = [-0.15, 0.12]; a.armR = [-0.15, 0.12];
  w.bedDoorAngle = 0.95;
  // the eyes: steady, one slow blink
  w.darkEyes = t > 1.25 && t < 1.42 ? 0.1 : 1;
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.55; w.lights.monitor = 0.8;
  w.exposure = 1.95;

  const h = headOf(a);
  const [bx, , bz] = BED_DOOR;
  w.cam = shots(t, [
    // Part 2's last frame, still creeping towards the dark doorway
    [0, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.05, 1.75, -0.6]], [1.9, [0.12, 1.85, -1.25]]]), look: [bx + 0.22, 1.7, bz - 0.55], fov: keys(lt, [[0, 30], [1.9, 26]]), roll: 0 })],
    // his face, from the room side: a slow push, the cold sweat of it
    [1.9, (_t, lt) => ({ pos: around(h, a.rotY, keys(lt, [[0, 1.9], [3.1, 1.5]]), -0.02), look: [h[0], h[1] - 0.08, h[2]], fov: 32, roll: 0.01 * noise1(t, 2) })],
  ]);
  void ramp;
  const hh = handheld(t, 0.006, 2);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
