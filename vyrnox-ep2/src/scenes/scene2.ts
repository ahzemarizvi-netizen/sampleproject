import { handheld, headYawTo, keys, path, vkeys } from "../animations/keys";
import { R } from "../environments/layout";
import { cue, ramp, type V3 } from "../lib/time";
import { around, FUTURE_POS, headPos, SEAT_Y, standing, WINDOW_C } from "./base";
import { ln } from "./lines";
import { shots, type World } from "./types";

export const BACK_SPOT: V3 = [2.55, 0, -0.15];

/** 7–17 s — nobody there. Then glass breaking, heard ten seconds early, and the voice: get away from the window. */
export const scene2 = (t: number, w: World) => {
  const gf = cue("glassFuture");
  const stand = 11.9;
  const a = w.alex;
  const faceWin = Math.atan2(WINDOW_C[0] - BACK_SPOT[0], WINDOW_C[2] - BACK_SPOT[2]);
  w.chairRot = Math.atan2(FUTURE_POS[0] - R.chair[0], FUTURE_POS[2] - R.chair[2]) + Math.PI * 2 + 0.25 * ramp(t, gf, gf + 0.4);
  if (t < stand) {
    a.rotY = w.chairRot;
    a.armL = [-0.7, -0.7]; a.armR = [-0.7, -0.7];
  } else {
    const up = ramp(t, stand, stand + 0.55);
    standing(w);
    a.sit = 1 - up;
    const p = path(t, [[stand + 0.4, [R.chair[0], 0, R.chair[2]]], [stand + 1.6, [2.15, 0, -0.9]], [15.6, BACK_SPOT]], 0.55);
    a.pos = [p.pos[0], SEAT_Y * (1 - up), p.pos[2]];
    a.phase = p.phase; a.gait = p.speed * 0.4;
    // walks backwards, eyes on the window
    a.rotY = keys(t, [[stand, w.chairRot], [stand + 0.8, faceWin]]);
    a.armL = [-0.25, 0.25]; a.armR = [-0.25, 0.25];
  }
  const hear = ramp(t, gf, gf + 0.2);
  a.headYaw = t < gf ? keys(t, [[7, -0.5], [8.4, 0.45], [9.2, 0]]) : t < stand ? headYawTo(a.pos, a.rotY, WINDOW_C, 1.2) : 0;
  a.face.eyeOpen = 1.1 + 0.3 * hear;
  a.face.pupilScale = 1 - 0.3 * hear;
  a.face.mouth = hear > 0.5 ? "o" : "worried";
  a.face.mouthOpen = 0.2 + 0.3 * hear;
  a.face.browY = 0.4 + 0.5 * hear; a.face.browAngle = 0.4;
  a.face.pupilX = t < gf ? keys(t, [[7, -0.6], [8.4, 0.6], [9.2, 0]]) : 0;
  // POV: hide his own head from the lens
  if (t < 8.4) a.visible = false;
  w.echo = { strength: hear * (1 - ramp(t, ln("x1").end + 0.3, ln("x1").end + 1.0)), color: "#b26bff" };
  // the city outside goes dark, block by block
  w.window = keys(t, [[12.5, 0.5], [16.8, 0.12]]);

  const h = headPos(w);
  w.cam = shots(t, [
    // his eyes: the dark, empty room where the other boy stood
    [7, (_t, lt) => ({ pos: [h[0] + 0.05, h[1] + 0.05, h[2] + 0.1], look: vkeys(lt, [[0, [-3.6, 1.6, 0.7]], [1.4, [0.4, 1.4, 2.9]]]), fov: 44, roll: 0 })],
    [8.4, (_t, lt) => ({ pos: around(h, w.chairRot + 0.2, keys(lt, [[0, 1.7], [3.4, 1.45]]), 0.0), look: [h[0], h[1] - 0.1, h[2]], fov: 30, roll: 0 })],
    // from the door corner: Alex backs away, the window (and the city) behind him
    [stand - 0.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [-0.4, 1.95, 0.4]], [5.2, [0.35, 1.9, 0.35]]]), look: [a.pos[0], 1.6, a.pos[2]], fov: 38, roll: 0 })],
  ]);
  const hh = handheld(t, 0.01, 3);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
