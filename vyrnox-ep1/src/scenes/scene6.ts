import { handheld, keys, vkeys } from "../animations/keys";
import { R } from "../environments/layout";
import { cue, ramp, type V3 } from "../lib/time";
import { around, headOf, headPos, heldPhone, phonePov, seated } from "./base";
import { talk } from "./lines";
import { blackoutNeon } from "./scene5";
import { shots, type World } from "./types";

/** Where Future Alex stands: right behind the chair, over Alex's right shoulder. */
export const FUTURE_POS: V3 = [R.chair[0] - 0.8, 0, R.chair[2] + 1.0];

/** 53–60 s — the phone counts down; the voice is real now; and he is standing right behind him. */
export const scene6 = (t: number, w: World) => {
  const on = cue("phoneOn"), real = cue("voiceReal"), rev = cue("reveal");
  w.chairRot = Math.PI;
  seated(w, t);
  const a = w.alex;
  w.neon = blackoutNeon(t);
  w.window = 0.5;
  w.hall = 0;
  w.doorOpen = 0;
  w.holo = { mode: "off", lt: 0, alpha: 0 };
  w.exposure = 1.5;
  w.lights = { key: 0.12, red: 1 - 0.6 * ramp(t, rev, rev + 0.3), futureGlow: ramp(t, rev - 0.05, rev + 0.12) * (1 + 0.15 * Math.sin(t * 17)) };

  // raises the phone from his lap as it lights up
  const lift = keys(t, [[53.2, 0], [53.8, 1]]);
  const arm = -0.7 - 0.6 * lift;
  a.armL = [arm, -0.7]; a.armR = [arm, -0.7];
  w.phone = {
    pos: heldPhone(a, 0.04 + 0.08 * lift, 0.05 + 0.15 * lift),
    rot: [-1.25 + 0.3 * lift, w.chairRot + Math.PI, 0],
    mode: t < on ? "off" : t < real + 0.1 ? "countdown" : "warn",
    lt: t - on,
    buzz: t > on && t < on + 0.4 ? 1 : 0,
  };
  a.headPitch = keys(t, [[53.15, -0.02], [53.9, 0.3], [real, 0.3], [real + 0.3, 0.05], [rev, 0.05], [rev + 0.15, -0.08]]);
  a.headYaw = keys(t, [[real + 0.3, 0], [56.6, 0.15], [rev, 0.15], [rev + 0.25, 0.28]]);
  a.lean = keys(t, [[rev, 0.05], [rev + 0.2, 0.14]]);
  const fear = ramp(t, real, real + 0.3);
  const shock = ramp(t, rev, rev + 0.12);
  a.face.mouth = fear > 0.3 && shock < 0.5 ? "worried" : "o";
  a.face.mouthOpen = 0.25 + 0.2 * fear + 0.5 * shock;
  a.face.eyeOpen = 1.2 + 0.15 * fear + 0.25 * shock;
  a.face.pupilScale = 0.65 - 0.15 * shock;
  a.face.pupilY = keys(t, [[53.9, 0], [54.1, 0.5], [real + 0.3, 0.5], [real + 0.6, 0]]);
  a.face.pupilX = keys(t, [[real + 0.6, 0], [56.6, 0.55], [rev, 0.75]]);
  a.face.browY = 0.6 + 0.4 * shock;
  a.face.browAngle = 0.5;
  a.face.blink = 0;
  a.headRoll = 0.02 * Math.sin(t * 33) * (fear + shock);

  // Future Alex: identical boy, glowing cyan eyes, leaning in towards Alex's ear
  const f = w.future;
  f.visible = t >= rev - 0.05;
  f.pos = FUTURE_POS;
  f.rotY = Math.atan2(R.chair[0] - FUTURE_POS[0], R.chair[2] - FUTURE_POS[2]) + 0.25;
  f.lean = 0.3;
  f.headPitch = 0.15;
  f.headYaw = -0.15;
  f.armL = [-0.15, 0.05]; f.armR = [-1.05, -0.25];
  f.face.mouth = "smirk";
  f.face.mouthOpen = 0.15 * talk(t, "x2");
  f.breath = t * 1.6;

  w.echo = { strength: 0.45 * fear * (1 - shock), color: "#ff3b6b" };

  const h = headPos(w);
  const fh = headOf(f);
  w.cam = shots(t, [
    // over the shoulder: the phone lights up in his hands
    [53, (_t, lt) => ({ pos: around([R.chair[0], h[1], R.chair[2]], Math.PI - 0.15, keys(lt, [[0, 1.5], [0.6, 1.42]]), 0.05), look: [h[0], h[1] - 0.2, h[2]], fov: 30, roll: 0 })],
    [53.6, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.36], [2.5, 0.3]])), look: w.phone.pos, fov: 30, roll: 0.05 })],
    // the real voice: terrified close-up, the phone glowing under his face
    [real - 0.15, (_t, lt) => ({ pos: around([R.chair[0], h[1], R.chair[2]], Math.PI + 0.1, keys(lt, [[0, 1.45], [2.9, 1.2]], (x) => x), -0.05), look: [h[0], h[1] - 0.12, h[2]], fov: 28, roll: keys(lt, [[0, 0.02], [2.9, -0.03]]) })],
    // reveal: two of him — Future Alex leans in over his shoulder
    [rev - 0.05, (_t, lt) => {
      const mid: V3 = [h[0] * 0.55 + fh[0] * 0.45, (h[1] + fh[1]) / 2 - 0.05, h[2] * 0.55 + fh[2] * 0.45];
      return { pos: vkeys(lt, [[0, [1.0, 1.98, -3.4]], [2.3, [1.05, 1.97, -3.2]]], (x) => 1 - Math.pow(1 - x, 2)), look: mid, fov: 38, roll: 0 };
    }],
  ]);
  const shake = t >= rev && t < rev + 0.5 ? (1 - (t - rev) / 0.5) * 0.04 : 0;
  const hh = handheld(t, 0.008 + shake, 7);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
