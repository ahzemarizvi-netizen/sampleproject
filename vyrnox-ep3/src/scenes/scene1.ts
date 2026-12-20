import { handheld, keys, vkeys } from "../animations/keys";
import { CORRIDOR_MID_X } from "../environments/Corridor";
import { cue, ramp } from "../lib/time";
import { around, headPos, phonePov, standing } from "./base";
import { HALL_END, holdPhone, lightsAt, OUT, staticAt } from "./ep3";
import { shots, type World } from "./types";

/** 0–7 s — PREVIOUSLY: "It's after m—", NO SIGNAL, the Static turns. Then the present: it comes for him. */
export const scene1 = (t: number, w: World) => {
  const cut = cue("recapCut");
  standing(w);
  lightsAt(t, w);
  w.doorOpen = 1;
  const a = w.alex;
  a.pos = OUT;
  // he turns to face it, then backs off a step once it starts walking
  a.rotY = keys(t, [[0, -Math.PI / 2 - 0.25], [4.2, -Math.PI / 2 - 0.25], [4.8, -0.3]]);
  if (t > 5.6) a.pos = [OUT[0] - 0.08 * ramp(t, 5.6, 6.4), 0, OUT[2] - 0.35 * ramp(t, 5.6, 6.4)];
  a.phase = ramp(t, 5.6, 6.4) * Math.PI; a.gait = 0.25 * Math.sin(ramp(t, 5.6, 6.4) * Math.PI);
  const lost = ramp(t, cut, cut + 0.1);
  holdPhone(w, 1 - ramp(t, 4.3, 4.9), t < cut ? "signal" : "nosignal", t < cut ? t : t - cut, 0.25, t > cut && t < cut + 0.4 ? 1 : 0);
  a.headPitch = keys(t, [[0, 0.22], [cut + 0.5, 0.25], [4.3, -0.02]]);
  a.face.eyeOpen = 1.2 + 0.3 * lost;
  a.face.pupilScale = 0.8 - 0.3 * lost;
  a.face.mouth = lost > 0.5 ? "o" : "worried"; a.face.mouthOpen = 0.2 + 0.3 * lost;
  a.face.browY = 0.5 + 0.4 * lost; a.face.browAngle = 0.5;
  a.face.pupilY = keys(t, [[0, 0.5], [4.1, 0.5], [4.4, 0]]);
  a.face.blink = 0;
  staticAt(t, w);
  w.echo = { strength: 0.3 * ramp(t, 0.3, 0.6) * (1 - lost), color: "#2ef2ff" };

  const h = headPos(w);
  w.cam = shots(t, [
    [0, (_t, lt) => ({ pos: around(h, a.rotY + 0.3, keys(lt, [[0, 2.35], [2.6, 2.1]], (x) => x), -0.02), look: [h[0], h[1] - 0.1, h[2]], fov: 30, roll: 0 })],
    [2.6, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.36], [1.3, 0.3]])), look: w.phone.pos, fov: 30, roll: 0.05 })],
    // behind him: the long hall, the moon window, and it
    [3.9, (_t, lt) => ({ pos: vkeys(lt, [[0, [6.25, 2.3, 7.3]], [1.1, [6.15, 2.25, 7.6]]], (x) => 1 - Math.pow(1 - x, 2)), look: [CORRIDOR_MID_X, 1.7, 12.5], fov: 34, roll: 0 })],
    // the present: its eyes flare and it starts walking
    [5.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [6.0, 1.25, 10.0]], [2.0, [5.95, 1.2, 9.6]]]), look: [HALL_END[0], 2.15, w.stat.pos[2]], fov: 40, roll: keys(lt, [[0, 0.04], [2, 0.0]]) })],
  ]);
  const hh = handheld(t, t > 5 ? 0.014 : 0.008, 7);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
