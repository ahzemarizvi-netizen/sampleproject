import { handheld, keys, vkeys } from "../animations/keys";
import { R } from "../environments/layout";
import { cue, ramp, type V3 } from "../lib/time";
import { around, headPos, seated } from "./base";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** 17–29 s — a ghost ring from the future; the dark phone; the real call exactly 10 s later. */
export const scene3 = (t: number, w: World) => {
  w.chairRot = keys(t, [[17.0, 1.25], [17.7, Math.PI]]);
  seated(w, t);
  const a = w.alex;
  const ghost = cue("ringFuture");
  const real = cue("ringReal");
  const hearK = ramp(t, ghost, ghost + 0.3);
  const ph: V3 = R.phoneRest;
  a.headPitch = keys(t, [[17.7, 0], [ghost + 0.2, 0.42]]);
  a.headYaw = keys(t, [[17.7, 0], [ghost + 0.2, 0.32]]);
  a.lean = keys(t, [[ghost, 0], [ghost + 1.2, 0.2], [ln("n8").end - 0.3, 0.2], [ln("n8").end, 0.06]]);
  a.face.pupilY = 0.55;
  a.face.pupilX = -0.2;
  const shock = ramp(t, real, real + 0.15);
  a.face.eyeOpen = 1 + 0.15 * hearK + 0.2 * shock;
  a.face.browAngle = 0.35 * hearK;
  a.face.browY = 0.3 * hearK + 0.5 * shock;
  a.face.mouth = shock > 0.5 ? "o" : "worried";
  a.face.mouthOpen = 0.4 * shock;
  // hand hovers over the phone while he waits
  a.armL = [keys(t, [[22, -0.55], [24.5, -1.0]]), 0.25];

  w.phone = { pos: ph, rot: [-Math.PI / 2, 0, 0.3], mode: t < real ? "ghost" : "call", lt: t - real, buzz: t >= real ? 1 : 0 };
  w.echo = { strength: hearK * (1 - ramp(t, 22, 23)), color: "#b26bff" };
  w.holo = { mode: t < 22 ? "wave" : "idle", lt: t - ghost, alpha: keys(t, [[17, 1], [19.5, 0.55]]) };

  const h = headPos(w);
  w.cam = shots(t, [
    [17, (_t, lt) => ({ pos: vkeys(lt, [[0, [-0.45, 2.3, -0.7]], [2.8, [-0.3, 2.2, -0.95]]]), look: vkeys(lt, [[0, [1.2, 1.3, -2.6]], [2.8, [1.0, 1.05, -3.0]]]), fov: 38, roll: 0 })],
    [ln("n7").start - 0.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [ph[0] + 0.05, 1.32, ph[2] + 0.28]], [5.2, [ph[0] + 0.02, 1.08, ph[2] + 0.12]]], (x) => x), look: [ph[0], ph[1], ph[2]], fov: 34, roll: 0.15 })],
    [ln("n8").end + 0.0, (_t, lt) => ({ pos: around(h, Math.PI + 0.3, keys(lt, [[0, 1.5], [3.4, 1.4]]), 0.0), look: [h[0], h[1] - 0.1, h[2]], fov: 37, roll: 0 })],
    [real - 0.35, (_t, lt) => ({ pos: vkeys(lt, [[0, [ph[0] + 0.03, 1.15, ph[2] + 0.16]], [1.0, [ph[0] + 0.02, 1.02, ph[2] + 0.1]]]), look: [ph[0], ph[1], ph[2]], fov: 34, roll: 0.15 })],
  ]);
  const hh = handheld(t, 0.006, 4);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
