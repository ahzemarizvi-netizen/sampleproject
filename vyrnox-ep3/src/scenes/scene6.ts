import { handheld, headYawTo, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, ramp, type V3 } from "../lib/time";
import { around, headOf, headPos, standing } from "./base";
import { holdPhone, lightsAt, STAND, staticAt } from "./ep3";
import { FACE_WINDOW } from "./scene5";
import { talk } from "./lines";
import { shots, type World } from "./types";

const MOM_STOP: V3 = [3.3, 0, 0.75];

/** 53–60 s — the door slides open. "Alex! Dinner's ready!" — heard right on time. THE END. */
export const scene6 = (t: number, w: World) => {
  const door = cue("momDoor"), mv = cue("momVoice");
  standing(w);
  lightsAt(t, w);
  staticAt(t, w);
  w.doorOpen = keys(t, [[door, 0], [door + 0.55, 1]]);
  // Mom
  const m = w.mom;
  m.visible = t > door + 0.1;
  const mp = path(t, [[door + 0.1, [5.2, 0, 1.05]], [door + 0.9, [3.75, 0, 1.0]], [door + 1.2, MOM_STOP]], 0.8);
  m.pos = mp.pos; m.phase = mp.phase; m.gait = mp.speed * 0.5;
  const toAlex = yawTo(MOM_STOP, STAND);
  m.rotY = t < door + 1.2 ? mp.heading : keys(t, [[door + 1.2, mp.heading], [door + 1.6, toAlex]]);
  m.headYaw = t > door + 0.6 ? headYawTo(m.pos, m.rotY, headPos(w)) : 0;
  m.armR = t > mv - 0.2 ? [keys(t, [[mv - 0.2, 0], [mv + 0.2, -2.6], [mv + 1.4, -2.6], [mv + 1.9, 0]]), (0.2 + 0.25 * Math.sin(t * 9)) * (1 - ramp(t, mv + 1.4, mv + 1.9))] : [0, 0];
  m.armL = t > mv + 1.2 ? [0, 0.65] : [0, 0];
  m.face.mouth = talk(t, "m1") > 0.1 ? "o" : "smile";
  m.face.mouthOpen = 0.6 * talk(t, "m1");
  m.face.smile = 0.6;
  m.face.browY = 0.3;
  // Alex
  const a = w.alex;
  const toMom = yawTo(STAND, MOM_STOP);
  const go = path(t, [[56.7, STAND], [58.2, [2.45, 0, 0.05]]], 0.7);
  a.pos = go.pos; a.phase = go.phase; a.gait = go.speed * 0.45;
  a.rotY = keys(t, [[door + 0.15, FACE_WINDOW], [door + 0.75, toMom]]);
  holdPhone(w, 0.55 * (1 - ramp(t, 55.8, 56.4)), "dead", 0, 0, 0);
  const grin = ramp(t, mv + 0.5, mv + 1.0);
  a.headPitch = 0.05;
  a.headYaw = keys(t, [[door, 0], [door + 0.15, 0.5], [door + 0.75, 0]]);
  a.face.eyeOpen = 1.05 + 0.15 * ramp(t, mv, mv + 0.3) - 0.1 * grin;
  a.face.mouth = grin > 0.5 ? "grin" : "smile";
  a.face.smile = 0.3 + 0.6 * grin; a.face.mouthOpen = 0.35 * grin;
  a.face.browY = 0.2 + 0.3 * ramp(t, mv, mv + 0.3); a.face.browAngle = 0;
  w.echo = { strength: 0, color: "#2ef2ff" };

  const h = headPos(w);
  const mh = headOf(m);
  w.cam = shots(t, [
    // the door slides open on warm light, and Mom steps in
    [53, (_t, lt) => ({ pos: vkeys(lt, [[0, [-0.25, 1.9, -0.95]], [1.6, [-0.05, 1.88, -0.85]]]), look: [2.9, 1.45, 0.4], fov: 40, roll: 0 })],
    // "Alex! Dinner's ready!" — no echo, no ten seconds early
    [mv - 0.1, (_t, lt) => ({ pos: around([mh[0], mh[1], mh[2]], m.rotY, keys(lt, [[0, 2.1], [1.8, 1.9]], (x) => x), -0.15), look: [mh[0], mh[1] - 0.35, mh[2]], fov: 36, roll: 0 })],
    // his grin
    [mv + 0.9, (_t, lt) => ({ pos: around(h, toMom + 0.3, keys(lt, [[0, 2.2], [0.8, 2.05]], (x) => x), -0.02), look: [h[0], h[1] - 0.1, h[2]], fov: 32, roll: 0 })],
    // the whole room, lights on: he goes to dinner
    [56.7, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.0, 2.3, -3.4]], [3.0, [2.95, 2.2, -3.1]]]), look: [2.75, 1.4, 0.45], fov: 40, roll: 0 })],
  ]);
  const hh = handheld(t, 0.006, 8);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
