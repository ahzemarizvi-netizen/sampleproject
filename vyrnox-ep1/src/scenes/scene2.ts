import { handheld, headYawTo, keys, path } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, headOf, headPos, seated } from "./base";
import { ln, talk } from "./lines";
import { shots, type World } from "./types";

/** 7–17 s — the empty hallway, then Mom walks in and says it again, word for word. */
export const scene2 = (t: number, w: World) => {
  w.chairRot = keys(t, [[7.0, 0.3], [7.8, 1.25]]);
  seated(w, t);
  const a = w.alex;
  const door = cue("momDoor");
  const real = cue("momReal");
  const m = w.mom;
  m.visible = t > door - 0.4;
  const p = path(t, [[door - 0.4, [5.6, 0, 1.05]], [door + 0.9, [4.0, 0, 1.0]], [door + 1.6, [3.2, 0, 0.55]]], 0.8);
  m.pos = p.pos; m.phase = p.phase; m.gait = p.speed * 0.5;
  m.rotY = t < door + 1.6 ? p.heading : keys(t, [[door + 1.6, p.heading], [door + 2.1, -2.2]]);
  m.headYaw = t > door + 0.9 ? headYawTo(m.pos, m.rotY, headPos(w)) : 0;
  m.armR = t > real - 0.2 ? [keys(t, [[real - 0.2, 0], [real + 0.2, -2.6]]), 0.2 + 0.25 * Math.sin(t * 9)] : [0, 0];
  m.armL = t > real + 1.0 ? [0, 0.65] : [0, 0];
  m.face.mouth = talk(t, "m2") > 0.1 ? "o" : "smile";
  m.face.mouthOpen = 0.6 * talk(t, "m2");
  m.face.smile = 0.6;
  m.face.browY = 0.3;

  const wow = ramp(t, ln("n5").start - 0.4, ln("n5").start);
  a.headYaw = t > door ? headYawTo(a.pos, a.rotY, [m.pos[0], 2.2, m.pos[2]], 1.0) : 0.15;
  a.face.eyeOpen = 1.1 + 0.2 * wow;
  a.face.browY = 0.5 + 0.4 * wow;
  a.face.browAngle = 0.3 * (1 - wow);
  a.face.mouth = wow > 0.5 ? "grin" : "neutral";
  a.face.smile = wow; a.face.mouthOpen = 0.4 * wow;
  a.face.pupilX = t < door ? 0.3 : 0.5;
  a.armL = [-0.5, 0.1]; a.armR = [-0.5, 0.1];

  w.phone = { pos: [1.15, 0.86, -1.55], rot: [-Math.PI / 2, 0, 0.6], mode: "off", lt: 0, buzz: 0 };
  w.holo = { mode: t < real ? "wave" : "idle", lt: t - cue("momFuture"), alpha: 1 };
  w.echo = { strength: 0, color: "#2ef2ff" };

  const h = headPos(w);
  const mh = headOf(m);
  const ots = (lt: number): [number, number, number] => [2.15 - 0.05 * Math.min(lt, 4), 2.05, -3.0 + 0.08 * Math.min(lt, 4)];
  w.cam = shots(t, [
    [7, (_t, lt) => ({ pos: ots(lt), look: [4.6, 1.45, 1.05], fov: 36, roll: 0 })],
    [10.5, (_t, lt) => ({ pos: around(h, w.chairRot + 0.35, keys(lt, [[0, 1.95], [1.2, 1.75]]), 0.02), look: [h[0], h[1] - 0.12, h[2]], fov: 32, roll: 0 })],
    [door - 0.4, (_t, lt) => ({ pos: ots(lt), look: m.visible ? [mh[0], mh[1] - 0.35, mh[2]] : [4.6, 1.45, 1.05], fov: 36, roll: 0 })],
    [ln("n5").start - 0.2, (_t, lt) => ({ pos: around(h, w.chairRot - 0.35, keys(lt, [[0, 1.85], [2.2, 1.65]]), 0.02), look: [h[0], h[1] - 0.1, h[2]], fov: 32, roll: 0 })],
  ]);
  const hh = handheld(t, 0.01, 3);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
