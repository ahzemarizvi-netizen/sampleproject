import { handheld, headYawTo, keys, path, vkeys } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, headPos, phonePov, standing } from "./base";
import { DOORSIDE, FACE_STATIC, holdPhone, lightsAt, signalVal, STAND, staticAt } from "./ep3";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** Alex at his stand in the middle of the room, phone up, the Static in front of him. */
export const atStand = (w: World, t: number) => {
  const a = w.alex;
  a.pos = STAND;
  a.rotY = FACE_STATIC;
  a.lean = -0.05;
  a.headRoll = 0.012 * Math.sin(t * 29);
};

/** 17–29 s — "It was hunting the future." It comes through the closed door. "It can't follow what you can't hear." */
export const scene3 = (t: number, w: World) => {
  const ph = cue("phase");
  standing(w);
  lightsAt(t, w);
  w.doorOpen = 0;
  const a = w.alex;
  if (t < 19.5) {
    // something on the other side of the door: he turns to face it and backs away into the room
    const p = path(t, [[18.0, DOORSIDE], [19.5, STAND]], 0.6);
    a.pos = p.pos; a.phase = -p.phase; a.gait = p.speed * 0.4;
    a.rotY = keys(t, [[17.75, -Math.PI / 2 - 0.15], [18.35, FACE_STATIC - 2 * Math.PI]]);
    a.lean = -0.05;
  } else {
    atStand(w, t);
  }
  staticAt(t, w);
  const menu = 26.0;
  const ph2 = t < menu ? "signal" : "poweroff";
  holdPhone(w, t < 19.6 ? 0.55 : 0.55 + 0.45 * ramp(t, 19.6, 20.2), ph2, t < menu ? t - cue("signal") : t - menu, t < menu ? signalVal(w) : 0, 0);
  const seen = ramp(t, ph, ph + 0.4);
  const heard = ramp(t, ln("x2").start, ln("x2").start + 0.3);
  a.headPitch = t < menu ? 0.05 * (1 - seen) : keys(t, [[menu, 0.05], [menu + 0.4, 0.26]]);
  a.headYaw = headYawTo(a.pos, a.rotY, [w.stat.pos[0], 2.3, w.stat.pos[2]], 0.6) * (t < menu ? 1 : 0.2);
  a.face.eyeOpen = 1.15 + 0.3 * seen;
  a.face.pupilScale = 0.9 - 0.35 * seen;
  a.face.mouth = seen > 0.5 ? "o" : "worried"; a.face.mouthOpen = 0.15 + 0.3 * seen - 0.15 * heard;
  a.face.browY = 0.5 + 0.4 * seen; a.face.browAngle = 0.5;
  a.face.pupilY = t > menu ? keys(t, [[menu, 0], [menu + 0.4, 0.55]]) : -0.15 * seen;
  a.face.blink = seen > 0.5 && t < menu ? 0 : a.face.blink;
  w.echo = { strength: 0.3 * heard * (1 - ramp(t, ln("x2").end + 0.2, ln("x2").end + 0.6)), color: "#b26bff" };

  const h = headPos(w);
  w.cam = shots(t, [
    // wide from the bed corner: he backs into the room; red light leaks round the shut door
    // wide: his back to the shut door, red light leaking under it
    [17, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.55, 1.9, -0.05]], [1.2, [0.7, 1.88, 0.0]]]), look: [3.3, 1.35, 0.95], fov: 40, roll: 0 })],
    // low, from the foot of the door: he backs away from it
    [18.7, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.8, 0.95, 0.2]], [0.9, [3.78, 1.0, 0.3]]]), look: [h[0], h[1] - 0.25, h[2]], fov: 40, roll: 0.03 })],
    // over his shoulder: it pushes straight through the closed door
    [19.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.25, 1.7, 1.1]], [2.3, [1.4, 1.75, 1.05]]]), look: vkeys(lt, [[0, [4.0, 1.55, 1.05]], [2.3, [3.7, 1.75, 1.0]]]), fov: 42, roll: 0 })],
    // it's in the room
    [21.9, (_t, lt) => ({ pos: vkeys(lt, [[0, [-1.1, 1.95, 1.0]], [1.5, [-0.9, 1.9, 0.9]]]), look: [2.6, 1.65, 0.25], fov: 40, roll: 0 })],
    // "It can't follow what you can't hear."
    [ln("x2").start - 0.2, (_t, lt) => ({ pos: around(h, a.rotY + 0.9, keys(lt, [[0, 2.3], [3.0, 2.05]], (x) => x), -0.03), look: [h[0], h[1] - 0.12, h[2]], fov: 32, roll: 0 })],
    // the power menu
    [menu + 0.3, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.35], [2.7, 0.3]])), look: w.phone.pos, fov: 30, roll: 0.03 })],
  ]);
  const hh = handheld(t, 0.009, 4);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
