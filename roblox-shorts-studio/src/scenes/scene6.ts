import { blinkAt, handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, noise1, ramp, type V3 } from "../lib/time";
import { ln, talk } from "./lines";
import { shots, type World } from "./types";

export const CLONE_INSIDE: V3 = [-1.3, 0, 0.3];
const STOP: V3 = [0, 0, 1.7];

/** SCENE 6 — THE FINAL REVEAL (73–90 s): run, open door, screen on, Player 2, turn around, clone. */
export const scene6 = (t: number, w: World) => {
  const a = w.alex;
  const run = path(t, [[73.3, [2.3, 0, 1.0]], [74.2, [1.0, 0, 1.35]], [75.1, STOP]], 1.15);
  a.pos = run.pos;
  a.phase = run.phase;
  a.gait = run.speed * 1.0;
  const turnStart = cue("s6_turn");
  const turned = keys(t, [[turnStart, 0], [turnStart + 1.9, Math.PI + 0.35]], (x) => x * x * (3 - 2 * x));
  a.rotY = t < 73.3 ? keys(t, [[73.0, 0.1], [73.3, run.heading]]) : t < 75.1 ? run.heading : t < turnStart ? keys(t, [[75.1, run.heading], [75.5, 0]]) : turned;
  a.lean = t < 75.1 ? 0.12 : t < 75.5 ? -0.12 : 0; // skid stop
  const screenOn = cue("s6_screen");
  // head glances back over the shoulder when the screen turns on
  a.headYaw = t > screenOn && t < turnStart ? keys(t, [[screenOn, 0], [screenOn + 0.4, 0.9], [screenOn + 2.4, 0.9], [screenOn + 3.0, 0.3]]) : t >= turnStart ? keys(t, [[turnStart, 0.3], [turnStart + 1.2, -0.2]]) : 0;
  const terror = Math.max(ramp(t, 75.4, 75.7), ramp(t, turnStart + 1.4, turnStart + 1.8));
  a.face.eyeOpen = 1.05 + 0.27 * terror;
  a.face.pupilScale = 1 - 0.32 * terror;
  a.face.browY = 0.9 * terror;
  a.face.browAngle = 0.8 * terror;
  a.face.mouth = terror > 0.5 ? "o" : "worried";
  a.face.mouthOpen = 0.55 * terror;
  a.face.blink = terror > 0.5 ? 0 : blinkAt(t, 6);
  a.armL = t < 75.1 ? [0, 0] : [-0.25 * terror, 0.1];
  a.armR = t < 75.1 ? [0, 0] : [-0.25 * terror, 0.1];

  const c = w.clone;
  const appear = turnStart - 0.1;
  c.visible = t > appear;
  c.pos = CLONE_INSIDE;
  c.rotY = yawTo(CLONE_INSIDE, STOP);
  c.face.mouth = "grin";
  c.face.smile = 1;
  c.face.mouthOpen = 0.25 + 0.5 * talk(t, "6_6");
  c.face.browAngle = -0.4;
  c.face.browY = -0.3;
  c.face.eyeOpen = 0.88;
  c.face.pupilScale = 0.72;
  c.face.pupilY = -0.1;
  c.headPitch = keys(t, [[86.6, 0.12], [88.6, 0.02]]);
  c.headRoll = keys(t, [[86.8, 0], [88.3, -0.12]]);

  w.doorAngle = 1.45 + noise1(t * 0.8, 4) * 0.05;
  const scrT = t - screenOn;
  w.screen.mode = t < screenOn ? "off" : t < cue("s6_msg") ? "boot" : "joined";
  w.screen.t = t < cue("s6_msg") ? scrT : t - cue("s6_msg");
  w.screen.glow = t < screenOn ? 0 : t < screenOn + 0.5 ? (noise1(t * 30, 1) > 0 ? 1 : 0.2) : 1;
  w.lights.monitor = w.screen.glow * 1.6;
  w.lights.alarm = t > cue("s6_msg") ? 0.35 + 0.35 * Math.abs(Math.sin((t - cue("s6_msg")) * 3)) : 0;
  // the ceiling bulb dies when the screen turns on
  w.lights.bulb = t < screenOn ? 0.5 : t < screenOn + 0.45 ? (noise1(t * 25, 7) > 0.1 ? 0.8 : 0) : 0;
  w.lights.hall = t < screenOn ? 0.3 : 0;
  w.lights.lamp = 0.9;
  w.lights.porch = 0;
  w.fog = 0.05;
  w.lights.doorKey = t < screenOn ? 0.6 : 0;
  w.exposure = t < cue("s6_msg") ? 2.0 : 1.7;

  const [mx, my, mz] = L.monitor.pos;
  w.cam = shots(t, [
    [73, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.95, 1.7, 3.62]], [2.35, [0.75, 1.75, 3.5]]]), look: [a.pos[0], 1.75, a.pos[2]] as V3, fov: 42, roll: keys(lt, [[0, -0.04], [2.35, 0]]) })],
    [ln("6_1").start, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.25, 1.75, 0.5]], [3.3, [1.05, 1.7, 1.05]]]), look: [-0.3, 1.45, 7] as V3, fov: 40, roll: 0 })],
    [screenOn - 0.15, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx + 1.2, 1.65, mz + 2.6]], [3.0, [mx + 0.6, 1.5, mz + 1.6]]]), look: [mx, my, mz] as V3, fov: 40, roll: 0 })],
    [cue("s6_msg") - 0.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx, my + 0.05, mz + 1.2]], [2.9, [mx, my, mz + 0.7]]], (x) => 1 - Math.pow(1 - x, 3)), look: [mx, my, mz] as V3, fov: 36, roll: 0 })],
    [turnStart - 0.25, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.25, 2.0, 3.7]], [2.2, [0.8, 2.1, 3.65]]]), look: vkeys(lt, [[0, [0, 2.0, 1.7]], [2.2, [-1.1, 1.9, 0.5]]]), fov: 36, roll: 0 })],
    [cue("s6_reveal"), (_t, lt) => {
      const e = (1 - Math.pow(1 - Math.min(1, lt / 2.7), 2)) * 2.7;
      return {
        pos: vkeys(e, [[0, [0.85, 2.1, 2.9]], [1.0, [-0.6, 2.08, 2.6]], [2.7, [-1.0, 2.04, 1.3]]], (x) => x),
        look: vkeys(lt, [[0, [-1.2, 2.0, 0.35]], [2.7, [-1.15, 2.0, 0.5]]]),
        fov: keys(lt, [[0, 36], [2.7, 30]]),
        roll: 0,
      };
    }],
  ]);
  const h = handheld(t, 0.008, 12);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1], w.cam.pos[2] + h[2]];
};
