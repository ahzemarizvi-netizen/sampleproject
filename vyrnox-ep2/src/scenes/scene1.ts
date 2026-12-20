import { handheld, keys, vkeys } from "../animations/keys";
import { cue, ramp, type V3 } from "../lib/time";
import { around, FUTURE_POS, headOf, headPos } from "./base";
import { R } from "../environments/layout";
import { shots, type World } from "./types";

/** 0–7 s — PREVIOUSLY: the boy behind him. "So he turned around." */
export const scene1 = (t: number, w: World) => {
  const spin = cue("spin");
  const target = Math.atan2(FUTURE_POS[0] - R.chair[0], FUTURE_POS[2] - R.chair[2]) + Math.PI * 2;
  w.chairRot = t < spin ? Math.PI : keys(t, [[spin, Math.PI], [spin + 0.55, target]], (x) => 1 - Math.pow(1 - x, 3));
  const a = w.alex;
  a.rotY = w.chairRot;
  a.armL = [-0.7, -0.7]; a.armR = [-0.7, -0.7];
  const turned = ramp(t, spin + 0.4, spin + 0.7);
  a.headYaw = keys(t, [[0, 0.28], [spin - 0.2, 0.28], [spin, 0]]);
  a.headPitch = 0.02;
  a.face.mouth = turned > 0.5 ? "worried" : "o";
  a.face.mouthOpen = 0.6 - 0.35 * turned;
  a.face.eyeOpen = 1.4;
  a.face.pupilScale = 0.55 + 0.3 * turned;
  a.face.pupilX = keys(t, [[spin - 0.3, 0.7], [spin, 0]]);
  a.face.browY = 1; a.face.browAngle = 0.5;
  a.face.blink = 0;
  a.headRoll = 0.02 * Math.sin(t * 33);

  const f = w.future;
  f.visible = t < spin + 0.35;
  f.pos = FUTURE_POS;
  f.rotY = Math.atan2(R.chair[0] - FUTURE_POS[0], R.chair[2] - FUTURE_POS[2]) + 0.25 + 0.3 * ramp(t, spin - 0.3, spin + 0.3);
  f.lean = 0.3; f.headPitch = 0.15; f.headYaw = -0.15;
  f.armL = [-0.15, 0.05]; f.armR = [-1.05, -0.25];
  f.face.mouth = "smirk";
  f.breath = t * 1.6;
  w.lights.futureGlow = f.visible ? 1 + 0.15 * Math.sin(t * 17) : 0;
  w.echo = { strength: 0.5 * ramp(t, 3.3, 3.5) * (1 - ramp(t, 4.6, 4.9)), color: "#b26bff" };

  const h = headPos(w);
  const fh = headOf(f);
  w.cam = shots(t, [
    [0, (_t, lt) => {
      const mid: V3 = [h[0] * 0.55 + fh[0] * 0.45, (h[1] + fh[1]) / 2 - 0.05, h[2] * 0.55 + fh[2] * 0.45];
      return { pos: vkeys(lt, [[0, [1.05, 1.97, -3.2]], [3.3, [1.1, 1.96, -3.0]]]), look: mid, fov: 38, roll: 0 };
    }],
    [3.3, (_t, lt) => ({ pos: around([R.chair[0], h[1], R.chair[2]], Math.PI + 0.12, keys(lt, [[0, 1.3], [1.5, 1.15]], (x) => x), -0.04), look: [h[0], h[1] - 0.1, h[2]], fov: 28, roll: -0.03 })],
    // where the other boy stood: he spins round to face us — and there's nobody
    [spin + 0.32, (_t, lt) => ({ pos: around([R.chair[0], h[1], R.chair[2]], target, keys(lt, [[0, 2.5], [1.4, 2.05]], (x) => 1 - Math.pow(1 - x, 2)), 0.05), look: [h[0], h[1] - 0.2, h[2]], fov: 34, roll: 0 })],
  ]);
  const shake = t >= spin && t < spin + 0.6 ? (1 - (t - spin) / 0.6) * 0.035 : 0;
  const hh = handheld(t, 0.008 + shake, 2);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
