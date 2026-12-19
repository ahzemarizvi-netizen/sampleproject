import { blinkAt, handheld, keys, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, easeOut, ramp, type V3 } from "../lib/time";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** SCENE 1 — THE SERVER (0–10 s): aerial intro, push to Alex, surprised close-up, server UI. */
export const scene1 = (t: number, w: World) => {
  const [sx, , sz] = L.spawn;
  const a = w.alex;
  a.pos = [sx, 0.12, sz];
  a.rotY = Math.PI;
  // spawn-in: drop from a little height
  const spawnK = easeOut(ramp(t, 0, 0.7));
  a.pos[1] = 0.12 + (1 - spawnK) * 0.9;
  a.headYaw = keys(t, [[0.8, 0], [1.6, 0.6], [2.8, -0.5], [3.8, 0], [7, 0.15], [9, -0.1]]);
  a.headPitch = keys(t, [[0, 0.1], [2, -0.05], [4, 0.05]]);
  const surprise = ramp(t, ln("1_0").end - 1.6, ln("1_0").end - 1.2);
  a.face.eyeOpen = 1 + 0.3 * surprise;
  a.face.browY = 0.9 * surprise;
  a.face.browAngle = 0.4 * surprise;
  a.face.mouth = surprise > 0.4 ? "o" : "neutral";
  a.face.mouthOpen = 0.4 * surprise;
  a.face.pupilX = keys(t, [[1.6, 0.5], [2.8, -0.6], [3.8, 0], [4.4, 0], [5, 0.3]]);
  a.face.blink = surprise > 0.5 ? 0 : blinkAt(t);
  a.armL = [keys(t, [[0, -0.4], [0.7, 0]]), 0.15 * (1 - spawnK)];
  a.armR = [keys(t, [[0, -0.4], [0.7, 0]]), 0.15 * (1 - spawnK)];
  w.tags.alex = 1 - ramp(t, 3.6, 4.1);
  w.lights.spawn = 1 - ramp(t, 0.1, 2.0) * 0.8;
  w.lights.lamp = 0.9;
  w.lights.bulb = 0.15; // house looks dark from outside
  w.screen.mode = "off";
  w.fog = 0.032;
  w.lights.porch = 1.2;
  w.clockMinute = 0;

  w.cam = shots(t, [
    [0, (_t, lt) => ({ pos: vkeys(lt, [[0, [15, 17, 33]], [4.2, [4.6, 5.2, 22.5]]]), look: vkeys(lt, [[0, [0, 1.5, 7]], [4.2, [0, 1.9, 15.5]]]), fov: 42, roll: keys(lt, [[0, 0.05], [4.2, 0]]) })],
    [4.2, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.25, 2.05, 13.9]], [1.1, [0.15, 2.05, 14.45]]]), look: [0, 2.02, 16] as V3, fov: 30, roll: 0 })],
    [cue("s1_serverUi"), (_t, lt) => ({ pos: vkeys(lt, [[0, [1.4, 2.5, 18.6]], [5, [0.7, 2.25, 18.0]]]), look: vkeys(lt, [[0, [0, 1.8, 10]], [5, [0, 2.2, 8]]]), fov: 36, roll: 0 })],
  ]);
  const h = handheld(t, 0.015);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1], w.cam.pos[2] + h[2]];
};
