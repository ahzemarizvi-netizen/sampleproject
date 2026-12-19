import { handheld, keys, vkeys } from "../animations/keys";
import { R } from "../environments/layout";
import { cue, noise1, ramp } from "../lib/time";
import { around, headPos, heldPhone, seated } from "./base";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** Neon power-down flicker: on → stutter → off. */
export const blackoutNeon = (t: number) => {
  const b = cue("blackout");
  if (t < b) return 1;
  if (t < b + 0.55) return noise1(t * 40, 2) > 0.1 ? 0.9 : 0.05;
  return 0.02;
};

/** 41–53 s — "Until tonight." The room dies, and a voice from ten seconds ahead speaks behind him. */
export const scene5 = (t: number, w: World) => {
  const b = cue("blackout");
  const v = cue("voiceFuture");
  w.chairRot = Math.PI;
  seated(w, t);
  const a = w.alex;
  w.neon = blackoutNeon(t);
  w.window = keys(t, [[b, 1], [b + 0.6, 0.5]]);
  w.lights = { key: keys(t, [[b, 1], [b + 0.6, 0.12]]), red: ramp(t, b + 0.5, b + 1.2), futureGlow: 0 };
  w.hall = keys(t, [[b, 1], [b + 0.4, 0]]);
  w.doorOpen = 0;
  w.holo = t < b ? { mode: "idle", lt: t, alpha: 0.85 } : t < b + 0.6 ? { mode: "glitch", lt: t - b, alpha: 0.9 } : { mode: "off", lt: 0, alpha: 0 };
  w.exposure = keys(t, [[b, 1.35], [b + 0.8, 1.75]]);

  const dark = ramp(t, b, b + 0.4);
  const freeze = ramp(t, v - 0.05, v + 0.2);
  a.headPitch = keys(t, [[41, 0.05], [b, 0.05], [b + 0.6, -0.12], [v, -0.12], [v + 0.25, -0.02]]);
  a.headYaw = keys(t, [[b, 0], [b + 0.5, -0.35], [b + 1.4, 0.3], [v - 0.2, 0], [v + 0.3, 0.06], [50.5, 0.06], [52.6, -0.18]]);
  a.lean = keys(t, [[b, 0.05], [v, 0.1], [v + 0.25, -0.08]]);
  a.face.mouth = t < b ? "smirk" : freeze > 0.5 ? "worried" : "o";
  a.face.mouthOpen = 0.2 * dark + 0.2 * freeze;
  a.face.eyeOpen = 1 + 0.15 * dark + 0.3 * freeze;
  a.face.pupilScale = 1 - 0.35 * freeze;
  a.face.browY = 0.3 * dark + 0.6 * freeze;
  a.face.browAngle = 0.45 * freeze;
  a.face.pupilX = freeze > 0 ? 0.15 * Math.sin(t * 2.3) : -0.3 * Math.sin((t - b) * 3) * dark;
  if (freeze > 0.5) a.face.blink = 0;
  a.headRoll = freeze * 0.015 * Math.sin(t * 31); // trembling

  // phone resting in both hands on his lap, screen dark
  a.armL = [keys(t, [[v, -0.5], [v + 0.3, -0.7]]), -0.7];
  a.armR = [keys(t, [[v, -0.5], [v + 0.3, -0.7]]), -0.7];
  w.phone = { pos: heldPhone(a, 0.04, 0.05), rot: [-1.25, w.chairRot + Math.PI, 0], mode: "off", lt: 0, buzz: 0 };
  w.echo = { strength: freeze * (1 - ramp(t, ln("x1").end + 0.6, ln("x1").end + 1.4)), color: "#b26bff" };

  const h = headPos(w);
  w.cam = shots(t, [
    // facing him across the desk: neon room behind
    [41, (_t, lt) => ({ pos: around([R.chair[0], h[1], R.chair[2]], Math.PI + keys(lt, [[0, 0.38], [3.4, 0.22]]), 1.4, -0.02), look: [h[0], h[1] - 0.18, h[2]], fov: 36, roll: 0 })],
    // the voice: slow push into his frozen face
    [v - 0.1, (_t, lt) => ({ pos: around([R.chair[0], h[1], R.chair[2]], Math.PI - 0.1, keys(lt, [[0, 1.42], [3.5, 1.18]], (x) => x), 0.0), look: [h[0], h[1] - 0.06, h[2]], fov: 28, roll: keys(lt, [[0, 0], [3.5, -0.04]]) })],
    // "ten seconds in the future": wide reverse over the desk — the dark, empty room behind him
    [ln("n15").start - 0.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.3, 2.8, -3.4]], [5.2, [1.3, 2.55, -3.3]]], (x) => x), look: vkeys(lt, [[0, [0.9, 0.9, 0.6]], [5.2, [0.9, 1.1, 0.0]]], (x) => x), fov: 40, roll: 0 })],
  ]);
  const hh = handheld(t, t > v ? 0.008 : 0.012, 6);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
