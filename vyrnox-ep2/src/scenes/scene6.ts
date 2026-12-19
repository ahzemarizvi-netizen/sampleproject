import { handheld, keys, vkeys } from "../animations/keys";
import { C, CORRIDOR_MID_X } from "../environments/Corridor";
import { cue, ramp, type V3 } from "../lib/time";
import { around, headPos, heldPhone, phonePov, standing } from "./base";
import { talk } from "./lines";
import { HIDE } from "./scene4";
import { shots, type World } from "./types";

const OUT: V3 = [C.x1 - 0.1, 0, HIDE[2]];

/** 53–60 s — the voice breaks off mid-word. NO SIGNAL. At the end of the hall, it turns around. */
export const scene6 = (t: number, w: World) => {
  const lost = cue("signalLost");
  standing(w);
  w.doorOpen = 1; w.crack = 1; w.window = 0.12;
  const a = w.alex;
  const step = ramp(t, 53.0, 53.9);
  a.pos = [HIDE[0] + (OUT[0] - HIDE[0]) * step, 0, HIDE[2]];
  a.rotY = keys(t, [[53, -Math.PI / 2], [53.9, -Math.PI / 2 - 0.25], [57.25, -Math.PI / 2 - 0.25], [57.9, -0.35]]);
  a.phase = step * Math.PI; a.gait = 0.3 * Math.sin(step * Math.PI);
  const lift = ramp(t, 54.0, 54.6);
  a.armL = [-0.2 - 1.1 * lift, -0.7 * lift]; a.armR = [-0.2 - 1.1 * lift, -0.7 * lift];
  w.phone = {
    pos: heldPhone(a, 0.12, 0.2),
    rot: [-0.75, a.rotY + Math.PI, 0],
    mode: t < lost ? "off" : "nosignal",
    lt: t - lost,
    buzz: t > lost && t < lost + 0.4 ? 1 : 0,
  };
  const cut = ramp(t, lost, lost + 0.1);
  a.headPitch = keys(t, [[54.4, 0], [55.0, 0.2], [lost + 0.9, 0.25], [57.4, -0.02]]);
  a.headYaw = 0;
  a.face.eyeOpen = 1.2 + 0.3 * cut;
  a.face.pupilScale = 0.8 - 0.3 * cut;
  a.face.mouth = cut > 0.5 ? "o" : "worried"; a.face.mouthOpen = 0.2 + 0.3 * cut;
  a.face.browY = 0.5 + 0.4 * cut; a.face.browAngle = 0.5;
  a.face.pupilY = keys(t, [[54.8, 0], [55.1, 0.5], [57.3, 0.5], [57.6, 0]]);
  // the Static re-forms at the end of the hall, and turns its head back
  const s = w.stat;
  s.visible = t > 57.2;
  s.pos = [CORRIDOR_MID_X, 0, 12.7];
  s.rotY = keys(t, [[58.3, 0], [59.0, Math.PI]]);
  s.dissolve = 1 - ramp(t, 57.3, 58.2);
  s.glitch = 0.3;
  s.eyes = keys(t, [[58.6, 0.6], [58.9, 1.4]]);
  w.lights.staticGlow = s.visible ? 1 - s.dissolve : 0;
  w.echo = { strength: 0.6 * ramp(t, 53.3, 53.6) * (1 - cut), color: "#2ef2ff" };
  void talk;

  const h = headPos(w);
  w.cam = shots(t, [
    [53, (_t, lt) => ({ pos: around(h, a.rotY + 0.3, keys(lt, [[0, 2.6], [3.3, 2.25]], (x) => x), -0.02), look: [h[0], h[1] - 0.1, h[2]], fov: 30, roll: 0 })],
    [lost, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.34], [0.9, 0.3]])), look: w.phone.pos, fov: 30, roll: 0.05 })],
    // behind him: the long hall, the window, and it
    [57.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [6.25, 2.3, 7.3]], [2.3, [6.05, 2.2, 7.85]]], (x) => 1 - Math.pow(1 - x, 2)), look: vkeys(lt, [[0, [CORRIDOR_MID_X, 1.6, 12.5]], [2.3, [CORRIDOR_MID_X, 1.9, 12.6]]]), fov: keys(lt, [[0, 36], [2.3, 30]]), roll: 0 })],
  ]);
  const hh = handheld(t, 0.008, 7);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
