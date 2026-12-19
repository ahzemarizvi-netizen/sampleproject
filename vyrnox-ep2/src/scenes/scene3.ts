import { handheld, keys, path, vkeys } from "../animations/keys";
import { C, CORRIDOR_MID_X } from "../environments/Corridor";
import { cue, ramp, type V3 } from "../lib/time";
import { around, DOOR_C, headPos, standing, STATIC_WINDOW, WINDOW_C } from "./base";
import { BACK_SPOT } from "./scene2";
import { shots, type World } from "./types";

/** 17–29 s — ten seconds later the glass cracks: something made of static. "Run. Now." */
export const scene3 = (t: number, w: World) => {
  const gr = cue("glassReal"), run = cue("run"), force = cue("doorForce");
  const a = w.alex;
  standing(w);
  w.window = 0.12;
  w.crack = keys(t, [[gr, 0], [gr + 0.35, 0.75], [24.2, 0.8], [24.6, 1]]);
  const faceWin = Math.atan2(WINDOW_C[0] - BACK_SPOT[0], WINDOW_C[2] - BACK_SPOT[2]);
  const atDoor: V3 = [DOOR_C[0] - 0.55, 0, DOOR_C[2]];
  if (t < run) {
    a.pos = BACK_SPOT;
    a.rotY = faceWin;
    a.armL = [-0.35, 0.3]; a.armR = [-0.35, 0.3];
    const k = ramp(t, gr, gr + 0.15);
    a.lean = -0.12 * k;
    a.face.eyeOpen = 1.2 + 0.3 * k; a.face.pupilScale = 0.9 - 0.4 * k;
    a.face.mouth = "o"; a.face.mouthOpen = 0.3 + 0.4 * k;
    a.face.browY = 0.6 + 0.4 * k; a.face.browAngle = 0.45;
    a.face.blink = k > 0.5 ? 0 : a.face.blink;
    a.headRoll = 0.015 * Math.sin(t * 31) * k;
  } else {
    // spin to the door, sprint, force the dead door open, through
    const p = path(t, [[run, BACK_SPOT], [run + 1.0, atDoor]], 0.9);
    const p2 = path(t, [[27.35, atDoor], [28.0, [C.x0 + 0.75, 0, DOOR_C[2]]], [28.9, [CORRIDOR_MID_X, 0, DOOR_C[2] + 1.0]]], 0.9);
    const thru = t >= 27.35;
    const q = thru ? p2 : p;
    a.pos = q.pos; a.phase = q.phase; a.gait = q.speed;
    a.rotY = t < run + 0.25 ? keys(t, [[run, faceWin], [run + 0.25, q.heading]]) : thru ? q.heading : t < run + 1.0 ? q.heading : Math.PI / 2;
    if (t > run + 1.0 && !thru) {
      // hands flat on the panel, dragging it sideways
      a.armL = [-1.45, -0.1]; a.armR = [-1.45, -0.1];
      a.lean = 0.15 + 0.05 * Math.sin(t * 20);
      a.gait = 0;
    }
    a.face.mouth = "frown"; a.face.mouthOpen = 0.4; a.face.eyeOpen = 1.25; a.face.browAngle = 0.5; a.face.browY = 0.5;
  }
  w.lights.key = 0.2 + 0.18 * ramp(t, run - 0.5, run);
  w.doorOpen = t < force ? 0 : keys(t, [[force, 0], [force + 0.25, 0.12], [force + 0.45, 0.1], [force + 0.95, 1]]);

  // the Static outside the window
  const s = w.stat;
  s.visible = t >= gr - 0.05;
  s.pos = STATIC_WINDOW;
  s.rotY = Math.PI / 2;
  s.reach = keys(t, [[gr, 0.85], [24.0, 0.85], [24.6, 1.0]]);
  s.headPitch = 0.12; s.headYaw = keys(t, [[22.0, 0], [22.8, 0.35], [24.2, 0.35], [24.6, 0.0]]);
  s.glitch = 0.25 + 0.6 * (ramp(t, gr, gr + 0.05) * (1 - ramp(t, gr + 0.3, gr + 0.8))) + 0.5 * ramp(t, 24.0, 24.6);
  s.eyes = 1;
  w.lights.staticGlow = s.visible ? 1 : 0;

  const h = headPos(w);
  w.cam = shots(t, [
    [17, (_t, lt) => ({ pos: around(h, a.rotY + Math.PI + 0.38, keys(lt, [[0, 1.55], [2.4, 1.35]]), 0.28), look: vkeys(lt, [[0, [WINDOW_C[0], 1.6, WINDOW_C[2]]], [2.4, [WINDOW_C[0], 1.7, WINDOW_C[2]]]]), fov: 36, roll: 0 })],
    // inside the room at the window: cracked glass, the thing behind it
    [gr - 0.02, (_t, lt) => ({ pos: vkeys(lt, [[0, [-2.0, 1.55, 1.35]], [2.6, [-2.55, 1.65, 1.25]]], (x) => 1 - Math.pow(1 - x, 2)), look: [-4.6, 1.85, 1.15], fov: 38, roll: keys(lt, [[0, 0.06], [2.6, 0.02]]) })],
    [22.0, (_t, lt) => ({ pos: around(h, a.rotY + 0.25, keys(lt, [[0, 1.6], [2.0, 1.4]]), 0.0), look: [h[0], h[1] - 0.12, h[2]], fov: 30, roll: 0 })],
    [24.05, (_t, lt) => ({ pos: vkeys(lt, [[0, [-2.7, 1.6, 0.9]], [1.0, [-2.9, 1.65, 1.0]]]), look: [-4.6, 1.9, 1.15], fov: 34, roll: -0.04 })],
    [run, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.6, 2.05, 3.65]], [2.2, [2.7, 2.0, 3.55]]]), look: vkeys(lt, [[0, [a.pos[0], 1.6, a.pos[2]]], [1.0, [DOOR_C[0] - 0.4, 1.6, DOOR_C[2]]]]), fov: 46, roll: 0 })],
    // from the hallway: he bursts through
    [27.45, (_t, lt) => ({ pos: vkeys(lt, [[0, [CORRIDOR_MID_X + 0.55, 1.9, 4.6]], [1.6, [CORRIDOR_MID_X + 0.4, 1.85, 4.4]]]), look: [a.pos[0], 1.5, a.pos[2]], fov: 40, roll: 0 })],
  ]);
  const shake = t >= gr && t < gr + 0.5 ? (1 - (t - gr) / 0.5) * 0.04 : 0;
  const hh = handheld(t, t > run ? 0.02 : 0.01 + shake, 4);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
