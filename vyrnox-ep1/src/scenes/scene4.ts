import { handheld, keys, vkeys } from "../animations/keys";
import { R } from "../environments/layout";
import { cue, ramp, type V3 } from "../lib/time";
import { around, handPos, headPos, heldPhone, phonePov, seated } from "./base";
import { shots, type World } from "./types";

/** 29–41 s — fast montage of predictions: mug, pop quiz, notification, victory spin. */
export const scene4 = (t: number, w: World) => {
  const mugT = cue("mug"), quizT = cue("quiz"), notifT = cue("notif"), winT = cue("awesome");
  w.chairRot = t < winT ? Math.PI : keys(t, [[winT, Math.PI], [winT + 1.6, Math.PI * 4]], (x) => 1 - Math.pow(1 - x, 3));
  seated(w, t);
  const a = w.alex;
  a.face.mouth = "smirk";
  a.face.browAngle = -0.2;
  const IN = -0.7; // arms swung inwards so both hands meet in front of the chest

  // M1: the mug slips out of his right hand — his left hand is already waiting under it
  const mt = t - mugT;
  if (t < quizT) {
    a.lean = 0.12;
    a.headPitch = keys(mt, [[0, 0.1], [0.4, 0.45]]); a.headYaw = 0.1;
    a.armR = [keys(mt, [[0, -1.35], [0.6, -1.6], [0.75, -1.5]]), -0.55];
    a.armL = [keys(mt, [[0, -0.55], [0.35, -0.95]]), keys(mt, [[0, 0.1], [0.35, -0.62]])];
    a.face.pupilY = 0.6;
    const from = handPos(a, 1, 0.86);
    const to = handPos(a, -1, 0.86);
    const f = ramp(mt, 0.7, 1.0);
    const ff = f * f;
    w.mug = mt < 0.7
      ? { pos: [from[0], from[1] - 0.03, from[2]], rot: [0, 0.6, keys(mt, [[0.45, 0], [0.7, 0.5]])] }
      : mt < 1.0
        ? { pos: [from[0] + (to[0] - from[0]) * f, from[1] - 0.03 + (to[1] - from[1]) * ff, from[2] + (to[2] - from[2]) * f], rot: [0.4 * f, 0.6 + 2 * f, 0.5 + 1.6 * f] }
        : { pos: [to[0], to[1] - 0.03, to[2]], rot: [0, 2.6, keys(mt, [[1.0, 2.1], [1.3, 0]])] };
    a.face.mouth = mt > 1.0 ? "grin" : "smirk";
    a.face.smile = 0.6;
    a.face.eyeOpen = 1.05;
  } else w.mug = { pos: R.mugRest, rot: [0, 0.6, 0] };

  // M2: quiz answered before the question appears (typing in the air at the holo)
  if (t >= quizT && t < notifT) {
    a.armL = [-1.25 + Math.sin(t * 23) * 0.06, IN * 0.4]; a.armR = [-1.25 + Math.sin(t * 25 + 1) * 0.06, IN * 0.4];
    a.headPitch = -0.15;
    a.face.pupilY = -0.4;
    a.face.mouth = t - quizT > 1.1 ? "grin" : "smirk";
  }
  // M3: lifts the phone just before the message lands
  const nt = t - notifT;
  if (t >= notifT && t < winT) {
    a.armR = [-1.3, IN]; a.armL = [-1.3, IN];
    a.headPitch = 0.3;
    a.face.pupilY = 0.4;
    a.face.mouth = nt > 0.7 ? "grin" : "smirk"; a.face.smile = 0.5; a.face.mouthOpen = 0.2;
    w.phone = { pos: heldPhone(a), rot: [-1.0, w.chairRot + Math.PI, 0], mode: "notif", lt: nt, buzz: nt > 0.6 && nt < 0.9 ? 1 : 0 };
  } else w.phone = { pos: R.phoneRest, rot: [-Math.PI / 2, 0, 0.3], mode: "off", lt: 0, buzz: 0 };
  // M4: victory spin
  if (t >= winT) {
    const up = ramp(t, winT + 0.2, winT + 0.6);
    a.armL = [-2.6 * up - 0.5 * (1 - up), 0.3]; a.armR = [-2.6 * up - 0.5 * (1 - up), 0.3];
    a.face.mouth = "grin"; a.face.smile = 1; a.face.mouthOpen = 0.6; a.face.eyeOpen = 1.1; a.face.browY = 0.6;
    a.headPitch = -0.15;
  }
  w.holo = t >= quizT && t < notifT ? { mode: "quiz", lt: t - quizT, alpha: 1 } : t >= winT ? { mode: "score", lt: t - winT - 0.4, alpha: 1 } : { mode: "idle", lt: t, alpha: t < quizT - 0.3 ? 0 : 0.8 };
  w.echo = { strength: 0.6 * (ramp(t, mugT, mugT + 0.2) * (1 - ramp(t, mugT + 0.6, mugT + 0.9)) + ramp(t, notifT, notifT + 0.2) * (1 - ramp(t, notifT + 0.5, notifT + 0.8))), color: "#2ef2ff" };

  const h = headPos(w);
  const holo: V3 = [R.desk[0], 1.75, R.desk[2] - 0.05];
  w.cam = shots(t, [
    [29, (_t, lt) => ({ pos: around([1.4, 1.2, -2.35], Math.PI + keys(lt, [[0, 0.62], [2.75, 0.5]]), keys(lt, [[0, 1.6], [2.75, 1.45]]), 0.18), look: [1.4, keys(lt, [[0, 1.45], [1.2, 1.12]]), -2.4], fov: 36, roll: -0.03 })],
    [quizT - 0.05, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.65, 2.45, -0.75]], [2.6, [2.5, 2.35, -1.0]]]), look: holo, fov: 34, roll: 0 })],
    [notifT - 0.05, (_t, lt) => ({ pos: phonePov(w.phone.pos, w.phone.rot, keys(lt, [[0, 0.36], [2.5, 0.3]])), look: w.phone.pos, fov: 30, roll: 0.05 })],
    [winT - 0.05, (_t, lt) => ({ pos: around([h[0], 2.25, -1.9], 0.9 - lt * 0.42, 2.6), look: [1.4, 1.45, -1.9], fov: 40, roll: 0 })],
  ]);
  const hh = handheld(t, 0.012, 5);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
