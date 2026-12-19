import { handheld, keys, path, vkeys } from "../animations/keys";
import { C, CORRIDOR_MID_X } from "../environments/Corridor";
import { cue, ramp, type V3 } from "../lib/time";
import { around, DOOR_C, headPos, standing } from "./base";
import { ln } from "./lines";
import { shots, type World } from "./types";

export const HIDE: V3 = [C.alcove.x1 - 0.42, 0, (C.alcove.z0 + C.alcove.z1) / 2];
export const HIDE_YAW = -Math.PI / 2;

/** Alex pressed into the alcove, hand over his mouth. */
export const hiding = (w: World, t: number, k = 1) => {
  const a = w.alex;
  a.pos = HIDE; a.rotY = HIDE_YAW;
  a.lean = -0.06;
  // back flat against the alcove wall, palms pressed to it
  a.armR = [0.28 * k, 0.22 * k];
  a.armL = [0.28 * k, 0.22 * k];
  a.headPitch = 0.05;
  a.face.mouth = "worried"; a.face.mouthOpen = 0.0;
  a.face.eyeOpen = 1.35; a.face.pupilScale = 0.6;
  a.face.browY = 0.8; a.face.browAngle = 0.55;
  a.headRoll = 0.012 * Math.sin(t * 29);
};

/** 29–41 s — the hallway sprint; the voice stays ten seconds ahead: "Left. Hide. Don't breathe." */
export const scene4 = (t: number, w: World) => {
  const hide = cue("hide"), sf = cue("stepsFuture");
  const a = w.alex;
  standing(w);
  w.doorOpen = 1;
  w.crack = 1;
  w.window = 0.12;
  if (t < hide) {
    const p = path(t, [[28.9, [CORRIDOR_MID_X, 0, DOOR_C[2] + 1.0]], [33.0, [CORRIDOR_MID_X - 0.1, 0, 7.4]], [34.3, [CORRIDOR_MID_X + 0.55, 0, 8.55]], [hide, HIDE]], 0.95);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * (t < 33 ? 1 : 0.55);
    a.rotY = t < 34.3 ? p.heading : keys(t, [[34.3, p.heading], [hide, HIDE_YAW]]);
    a.armL = [-0.2, 0.08]; a.armR = [-0.2, 0.08];
    a.headYaw = keys(t, [[30.9, 0], [31.3, -1.15], [32.1, -1.15], [32.5, 0]]);
    a.face.mouth = "frown"; a.face.mouthOpen = 0.45; a.face.eyeOpen = 1.25; a.face.browAngle = 0.5; a.face.browY = 0.4;
    a.face.pupilX = keys(t, [[30.9, 0], [31.3, 0.8], [32.1, 0.8], [32.5, 0]]);
  } else {
    hiding(w, t, ramp(t, hide - 0.1, hide + 0.5));
    const heard = ramp(t, sf, sf + 0.2);
    a.face.eyeOpen = 1.35 + 0.2 * heard;
    a.face.pupilScale = 0.6 - 0.15 * heard;
    a.face.pupilX = keys(t, [[sf, 0], [sf + 0.3, 0.7]]);
    a.face.blink = 0;
  }
  // a glimpse of the Static in the doorway behind him
  const s = w.stat;
  s.visible = t > 31.55 && t < 33.15;
  s.pos = [CORRIDOR_MID_X - 0.2, 0, DOOR_C[2] + 0.9];
  s.rotY = 0.35;
  s.glitch = 0.55;
  s.reach = 0.2;
  s.eyes = 1;
  w.lights.staticGlow = s.visible ? 1 : 0;
  w.echo = { strength: ramp(t, sf, sf + 0.2) * (1 - ramp(t, 40.4, 41)), color: "#ff3b6b" };

  const h = headPos(w);
  w.cam = shots(t, [
    // tracking ahead of him as he runs at the lens
    [29, (_t) => ({ pos: [a.pos[0] + 0.35, 1.95, a.pos[2] + 2.55], look: [a.pos[0], 1.55, a.pos[2]], fov: 40, roll: 0.02 * Math.sin(t * 4) })],
    // over his shoulder back down the hall: it's in the doorway
    [31.5, (_t, lt) => ({ pos: [a.pos[0] + 0.55, 2.3, a.pos[2] + 1.9 + lt * 0.2], look: vkeys(lt, [[0, [CORRIDOR_MID_X - 0.2, 1.9, DOOR_C[2] + 0.9]], [1.8, [CORRIDOR_MID_X - 0.1, 1.8, DOOR_C[2] + 1.3]]]), fov: 36, roll: 0 })],
    // "Left. Hide." — he ducks into the alcove
    [ln("x3").start, (_t, lt) => ({ pos: vkeys(lt, [[0, [C.x0 + 0.35, 2.2, 12.6]], [3.0, [C.x0 + 0.35, 2.1, 12.0]]]), look: vkeys(lt, [[0, [CORRIDOR_MID_X, 1.4, 8.4]], [2.2, [HIDE[0], 1.5, HIDE[2]]]]), fov: 42, roll: 0 })],
    // pressed into the dark, hand over his mouth
    [36.5, (_t, lt) => ({ pos: around(h, HIDE_YAW + 0.35, keys(lt, [[0, 2.7], [4.5, 2.35]], (x) => x), -0.02), look: [h[0], h[1] - 0.12, h[2]], fov: 30, roll: 0 })],
  ]);
  const hh = handheld(t, t < hide ? 0.025 : 0.007, 5);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
