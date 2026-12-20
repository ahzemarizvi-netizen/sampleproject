import { handheld, keys, path, vkeys } from "../animations/keys";
import { C, CORRIDOR_MID_X } from "../environments/Corridor";
import { cue, ramp } from "../lib/time";
import { around, headPos, phonePov, standing } from "./base";
import { DOORSIDE, holdPhone, lightsAt, OUT, signalVal, staticAt } from "./ep3";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** 7–17 s — back to his room, drags the dead door shut. One bar. The voice: "It's after me… my voice." */
export const scene2 = (t: number, w: World) => {
  const shut = cue("doorShut"), sig = cue("signal");
  standing(w);
  lightsAt(t, w);
  const a = w.alex;
  const inside: [number, number, number] = [3.35, 0, 1.05];
  if (t < shut) {
    const p = path(t, [[7.0, OUT], [7.45, [CORRIDOR_MID_X + 0.25, 0, 8.3]], [9.25, [CORRIDOR_MID_X, 0, 2.0]], [9.6, [C.x0 + 0.55, 0, 1.1]], [shut, inside]], 0.95);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed;
    a.rotY = t < 7.25 ? keys(t, [[7.0, -0.3], [7.25, p.heading]]) : p.heading;
    a.armL = [-0.2, 0.08]; a.armR = [-0.2, 0.08];
    a.headYaw = keys(t, [[7.6, 0], [7.9, 0.9], [8.4, 0.9], [8.7, 0]]);
    a.face.mouth = "frown"; a.face.mouthOpen = 0.45; a.face.eyeOpen = 1.25; a.face.browAngle = 0.5; a.face.browY = 0.4;
    w.phone = { pos: [a.pos[0], -1, a.pos[2]], rot: [0, 0, 0], mode: "off", lt: 0, buzz: 0 };
  } else if (t < 10.95) {
    // hands flat on the panel, dragging it shut
    a.pos = inside;
    a.rotY = Math.PI / 2;
    a.armL = [-1.45, -0.1]; a.armR = [-1.45, -0.1];
    a.lean = 0.15 + 0.05 * Math.sin(t * 20);
    a.face.mouth = "frown"; a.face.mouthOpen = 0.3; a.face.eyeOpen = 1.2; a.face.browAngle = 0.55;
    w.phone = { pos: [a.pos[0], -1, a.pos[2]], rot: [0, 0, 0], mode: "off", lt: 0, buzz: 0 };
  } else {
    // back against the door; the phone buzzes in his hand
    const turn = ramp(t, 10.95, 11.4);
    a.pos = [inside[0] + (DOORSIDE[0] - inside[0]) * turn, 0, inside[2] + (DOORSIDE[2] - inside[2]) * turn];
    a.rotY = keys(t, [[10.95, Math.PI / 2], [11.4, -Math.PI / 2 - 0.15]]);
    a.lean = -0.05;
    const lift = ramp(t, sig + 0.2, sig + 0.7);
    const heard = ramp(t, ln("x1").start, ln("x1").start + 0.3);
    holdPhone(w, lift, "signal", t - sig, signalVal(w), t > sig && t < sig + 0.5 ? 1 : 0);
    a.headPitch = 0.25 * lift;
    a.face.eyeOpen = 1.15 + 0.25 * heard; a.face.pupilScale = 0.9 - 0.3 * heard;
    a.face.mouth = heard > 0.5 ? "o" : "worried"; a.face.mouthOpen = 0.15 + 0.25 * heard;
    a.face.browY = 0.5 + 0.4 * heard; a.face.browAngle = 0.5;
    a.face.pupilY = 0.45 * lift * (1 - heard * 0.6);
    a.headRoll = 0.012 * Math.sin(t * 29);
  }
  w.doorOpen = t < shut ? 1 : keys(t, [[shut, 1], [shut + 0.3, 0.62], [shut + 0.45, 0.6], [10.9, 0]]);
  staticAt(t, w);
  const x1 = ln("x1");
  w.echo = { strength: 0.3 * ramp(t, x1.start, x1.start + 0.3) * (1 - ramp(t, x1.end + 0.2, x1.end + 0.6)), color: "#b26bff" };

  const h = headPos(w);
  w.cam = shots(t, [
    // from his doorway, looking down the hall: he sprints at us, the Static far behind
    [7.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [5.0, 1.9, -0.25]], [2.3, [5.05, 1.85, -0.1]]]), look: vkeys(lt, [[0, [a.pos[0], 1.7, a.pos[2]]], [2.3, [CORRIDOR_MID_X, 1.55, 3.0]]]), fov: 40, roll: 0 })],
    // inside the room: he drags the dead door shut on the red light
    // from the hall: the panel slides shut on his face
    [9.85, (_t, lt) => ({ pos: vkeys(lt, [[0, [5.6, 1.75, 1.25]], [1.1, [5.3, 1.72, 1.1]]]), look: [3.4, 1.65, 1.05], fov: 40, roll: 0 })],
    // inside: he spins round and presses his back to the door
    [10.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.5, 1.8, 0.35]], [1.0, [1.65, 1.8, 0.4]]]), look: [DOORSIDE[0], 1.75, DOORSIDE[2]], fov: 38, roll: 0 })],
    // one bar — and the voice comes through on the screen
    [sig + 0.55, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.36], [1.1, 0.31]])), look: [w.phone.pos[0], w.phone.pos[1] - 0.035, w.phone.pos[2]], fov: 30, roll: -0.04 })],
    // the voice is back
    [x1.start + 0.5, (_t, lt) => ({ pos: around(h, a.rotY + 0.3, keys(lt, [[0, 2.3], [4.5, 2.0]], (x) => x), -0.02), look: [h[0], h[1] - 0.1, h[2]], fov: 30, roll: 0 })],
  ]);
  const hh = handheld(t, t < shut ? 0.022 : 0.008, 3);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
