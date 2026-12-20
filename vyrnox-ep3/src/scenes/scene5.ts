import { handheld, keys, vkeys, yawTo } from "../animations/keys";
import { ramp, type V3 } from "../lib/time";
import { around, headPos, standing } from "./base";
import { FACE_STATIC, holdPhone, lightsAt, STAND, staticAt, threeQuarter } from "./ep3";
import { atStand } from "./scene3";
import { ln } from "./lines";
import { shots, type World } from "./types";

const WINDOW_LOOK: V3 = [-4, 0, 1.1];
export const FACE_WINDOW = yawTo(STAND, WINDOW_LOOK);

/** 41–53 s — frozen, it cracks and falls apart. "For the first time… the future didn't happen." The lights come back. */
export const scene5 = (t: number, w: World) => {
  standing(w);
  lightsAt(t, w);
  w.doorOpen = 0;
  atStand(w, t);
  const a = w.alex;
  staticAt(t, w);
  const turn = ramp(t, 46.5, 47.3);
  a.rotY = FACE_STATIC + (FACE_WINDOW - FACE_STATIC) * turn * turn * (3 - 2 * turn);
  a.headRoll = 0.012 * Math.sin(t * 29) * (1 - ramp(t, 43, 45));
  const down = ramp(t, 41.0, 41.8) * (1 - ramp(t, 49.9, 50.4));
  holdPhone(w, 1 - 0.45 * down, "dead", 0, 0, 0);
  const relief = ramp(t, 43.6, 44.6);
  const glow = ramp(t, 50.4, 51.2);
  a.headPitch = keys(t, [[41, 0.05], [41.5, -0.08], [43.6, -0.08], [44.4, 0.05], [49.9, 0.05], [50.5, 0.28]]);
  a.headYaw = keys(t, [[41, 0], [43.6, 0], [44.6, -0.25], [46.0, 0.25], [46.5, 0]]);
  a.face.eyeOpen = 1.4 - 0.4 * relief + 0.1 * ramp(t, 46.5, 47.3);
  a.face.pupilScale = 0.6 + 0.4 * relief;
  a.face.mouth = glow > 0.5 ? "smile" : relief > 0.5 ? "neutral" : "o";
  a.face.mouthOpen = 0.4 * (1 - relief);
  a.face.smile = 0.6 * glow + 0.15 * relief;
  a.face.browY = 0.9 - 0.6 * relief; a.face.browAngle = 0.5 * (1 - relief) + 0.15;
  a.face.pupilY = keys(t, [[41, -0.2], [43.6, -0.2], [44.4, 0], [49.9, 0], [50.5, 0.55]]);
  a.face.blink = t < 43.6 ? 0 : a.face.blink;
  w.echo = { strength: 0, color: "#2ef2ff" };

  const h = headPos(w);
  const q = threeQuarter(2.6, 1.35);
  w.cam = shots(t, [
    // low, beside him: the frozen thing cracks and comes apart into the dark
    [41, (_t, lt) => ({ pos: vkeys(lt, [[0, q.pos], [2.8, threeQuarter(3.0, 1.4).pos]]), look: [q.look[0], keys(lt, [[0, 1.85], [2.8, 2.15]]), q.look[2]], fov: 42, roll: keys(lt, [[0, 0.03], [2.8, 0.01]]) })],
    // his face: it's over. The neon stutters back on behind him
    [ln("n5").start - 0.35, (_t, lt) => ({ pos: around(h, FACE_STATIC + 0.42, keys(lt, [[0, 2.05], [2.8, 2.3]], (x) => x), -0.03), look: [h[0], h[1] - 0.1, h[2]], fov: 32, roll: 0 })],
    // the city comes back, block by block
    [46.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [-1.2, 1.65, 0.0]], [3.4, [-1.6, 1.7, 0.25]]]), look: [-4.6, 1.85, 1.15], fov: 40, roll: 0 })],
    // he looks at the dead phone, and smiles
    [50.0, (_t, lt) => ({ pos: around(h, a.rotY + 0.45, keys(lt, [[0, 2.4], [3.0, 2.15]], (x) => x), 0.0), look: [h[0], h[1] - 0.18, h[2]], fov: 34, roll: 0 })],
  ]);
  const hh = handheld(t, 0.007, 6);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
