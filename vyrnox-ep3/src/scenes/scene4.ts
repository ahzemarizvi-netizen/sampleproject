import { blinkAt, handheld, keys, vkeys } from "../animations/keys";
import { cue, noise1, ramp, type V3 } from "../lib/time";
import { around, headOf, headPos, phonePov, standing } from "./base";
import { FACE_STATIC, holdPhone, lightsAt, STAND, staticAt, threeQuarter } from "./ep3";
import { atStand } from "./scene3";
import { ln } from "./lines";
import { shots, type World } from "./types";

const F: V3 = [Math.sin(FACE_STATIC), 0, Math.cos(FACE_STATIC)];
const SIDE: V3 = [Math.cos(FACE_STATIC), 0, -Math.sin(FACE_STATIC)];
/** Future Alex, just behind his shoulder: the voice, seen once more before it goes. */
export const FUTURE_AT: V3 = [STAND[0] - F[0] * 0.85 - SIDE[0] * 0.42, 0, STAND[2] - F[2] * 0.85 - SIDE[2] * 0.42];

/** 29–41 s — the future: in ten seconds it reaches him. "Turn me off, Alex. You'll never hear me again." He does. */
export const scene4 = (t: number, w: World) => {
  const rf = cue("reachFuture"), off = cue("off");
  standing(w);
  lightsAt(t, w);
  w.doorOpen = 0;
  atStand(w, t);
  const a = w.alex;
  staticAt(t, w);
  const slide = ramp(t, 38.3, off - 0.05);
  const mode = t < off ? "poweroff" : t < off + 0.6 ? "shutdown" : "dead";
  holdPhone(w, 1, mode, t < off ? t - 26.0 : t - off, slide, 0);
  const heard = ramp(t, rf, rf + 0.2);
  const resolve = ramp(t, 36.8, 37.6);
  a.headPitch = keys(t, [[29, 0.26], [29.4, 0.05], [30.6, 0.05], [31.2, 0.2], [36.6, 0.2], [37.0, 0.0], [38.1, 0.0], [38.4, 0.24]]);
  a.face.eyeOpen = 1.2 + 0.3 * heard * (1 - resolve) - 0.15 * resolve;
  a.face.pupilScale = 0.9 - 0.35 * heard * (1 - resolve);
  a.face.mouth = resolve > 0.5 ? "smile" : heard > 0.5 ? "o" : "worried";
  a.face.smile = 0.35 * resolve;
  a.face.mouthOpen = (0.35 * heard) * (1 - resolve);
  a.face.browY = 0.5 + 0.4 * heard * (1 - resolve); a.face.browAngle = 0.5;
  a.face.pupilY = keys(t, [[29, 0.55], [29.4, -0.1], [30.6, -0.1], [31.2, 0.5], [36.6, 0.5], [37.0, 0], [38.1, 0], [38.4, 0.55]]);
  a.face.blink = t > 36.8 && t < 38.1 ? blinkAt(t, 4) : t > off && t < off + 0.5 ? 1 : 0;
  // the voice, seen: Future Alex behind his shoulder — a nod, and he's gone the instant the phone dies
  const f = w.future;
  const flick = t > off ? (noise1(t * 40, 2) > 0 ? 1 : 0) : 1;
  f.visible = t > 36.5 && t < off + 0.3 && flick > 0;
  f.pos = FUTURE_AT; f.rotY = FACE_STATIC - 0.5;
  f.face.mouth = "smile"; f.face.smile = 0.55;
  f.headPitch = keys(t, [[37.2, 0.05], [37.5, 0.28], [37.9, 0.05]]);
  f.headYaw = -0.15;
  f.armL = [0.05, 0.05]; f.armR = [0.05, 0.05];
  f.breath = t * 1.6;
  w.lights.futureGlow = f.visible ? (0.85 + 0.15 * Math.sin(t * 17)) * ramp(t, 36.5, 36.9) : 0;
  w.echo = { strength: 0.35 * Math.max(heard * (1 - ramp(t, rf + 0.9, rf + 1.4)), ramp(t, ln("x3").start, ln("x3").start + 0.3) * (1 - ramp(t, ln("x3").end + 0.2, ln("x3").end + 0.6))), color: t < ln("x3").start ? "#ff3b6b" : "#b26bff" };

  const h = headPos(w);
  const fh = headOf(f);
  const two = threeQuarter();
  w.cam = shots(t, [
    // he hears it ten seconds early: the Static reaching him
    [29, (_t, lt) => ({ pos: around(h, a.rotY + 0.95, keys(lt, [[0, 2.3], [1.4, 2.15]], (x) => x), -0.03), look: [h[0], h[1] - 0.12, h[2]], fov: 32, roll: 0 })],
    // side on: the phone's glow between them, and the gap closing
    [ln("x3").start, (_t, lt) => ({ pos: vkeys(lt, [[0, two.pos], [2.9, threeQuarter(2.7).pos]]), look: two.look, fov: 40, roll: 0 })],
    // from above: ten seconds
    [ln("x3").end, (_t, lt) => ({ pos: around(h, a.rotY + 0.78, keys(lt, [[0, 2.2], [3.3, 1.85]], (x) => x), 0.1), look: [h[0], h[1] - 0.12, h[2]], fov: 30, roll: 0 })],
    // the voice, one last time: it's him
    [36.6, (_t, lt) => ({ pos: around(h, a.rotY - 0.95, keys(lt, [[0, 2.95], [1.6, 2.75]], (x) => x), 0.0), look: [h[0] * 0.5 + fh[0] * 0.5, h[1] - 0.1, h[2] * 0.5 + fh[2] * 0.5], fov: 44, roll: 0 })],
    // slide to power off
    [38.2, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.32], [1.1, 0.29]])), look: w.phone.pos, fov: 30, roll: 0 })],
    // frozen, a hand's width from his face
    [39.3, (_t, lt) => ({ pos: vkeys(lt, [[0, threeQuarter(2.5, 1.7).pos], [1.7, threeQuarter(2.3, 1.65).pos]]), look: two.look, fov: 38, roll: 0 })],
  ]);
  const hh = handheld(t, t > off ? 0.004 : 0.008, 5);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
