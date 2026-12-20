import { handheld, keys, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, noise1, ramp } from "../lib/time";
import { around, BED_DOOR, head, scared } from "./p2";
import { atDoor } from "./scene7";
import { shots, type World } from "./types";

/** SCENE 8 (52–60 s): three slow knocks — from the bedroom door. He turns. The dark doorway. Black. */
export const scene8 = (t: number, w: World) => {
  const k1 = cue("s8_knock1"), k2 = cue("s8_knock2"), k3 = cue("s8_knock3");
  const a = w.alex;
  atDoor(w);
  a.armR = [0, 0.1]; a.armL = [0, 0.1];
  // he turns slowly from the front door to face the room
  a.rotY = keys(t, [[k1 + 0.2, 0], [k3 - 0.1, Math.PI - 0.08]], (x) => x * x * (3 - 2 * x));
  a.headYaw = keys(t, [[52, 0.5], [k1 + 0.05, 0.5], [k1 + 0.5, 0.75], [k3 - 0.4, 0.05]]);
  scared(a, 0.6 + 0.4 * ramp(t, k1, k1 + 0.15));
  a.face.blink = 0;
  a.face.pupilX = keys(t, [[k1, 0], [k1 + 0.3, 0.8], [k3, 0.2]]);
  // knocks rattle the bedroom door; after the third, it creaks open onto pitch black
  const knock = [k1, k2, k3].reduce((m, k) => Math.max(m, t >= k && t < k + 0.18 ? 1 - (t - k) / 0.18 : 0), 0);
  w.bedDoorRattle = knock * (noise1(t * 80, 1) > 0 ? 1 : -1);
  w.bedDoorAngle = keys(t, [[k3 + 0.55, 0], [58.9, 0.95]], (x) => x * x);
  w.darkEyes = ramp(t, 58.55, 58.9);
  w.screen.mode = "chat"; w.lights.monitor = 0.8;
  w.lights.bulb = t < k3 ? 0.28 : keys(t, [[k3, 0.28], [58.3, 0.08]]);
  w.lights.doorKey = 0.6;
  w.exposure = 1.9;

  const h = head(a);
  const [bx, , bz] = BED_DOOR;
  w.cam = shots(t, [
    // his face at the front door
    [52, (_t, lt) => ({ pos: around(h, 1.05, keys(lt, [[0, 1.55], [3.4, 1.4]]), -0.05), look: [h[0], h[1] - 0.12, h[2]], fov: 36, roll: 0 })],
    // the bedroom door across the dark room: knock one
    [k1 - 0.08, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.9, 1.95, 2.4]], [0.95, [0.85, 1.9, 2.2]]]), look: [bx, 1.35, bz], fov: 32, roll: 0 })],
    // he turns, slowly, towards us
    [k2 - 0.08, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.15, 2.0, 1.1]], [0.95, [0.15, 2.0, 1.2]]]), look: [h[0], 1.9, h[2]], fov: 32, roll: 0 })],
    // the dark doorway: the camera drifts towards it
    [k3 - 0.08, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.25, 1.95, 2.4]], [2.0, [0.05, 1.75, -0.6]]], (x) => x * x * (3 - 2 * x)), look: [bx + 0.2, 1.45, bz - 0.5], fov: keys(lt, [[0, 36], [2.0, 30]]), roll: 0 })],
  ]);
  void L;
  const hh = handheld(t, 0.006, 8);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
