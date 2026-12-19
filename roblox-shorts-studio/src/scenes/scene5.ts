import { blinkAt, handheld, headYawTo, keys, path, vkeys, yawTo } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, noise1, ramp, type V3 } from "../lib/time";
import { ln } from "./lines";
import { shots, type World } from "./types";

export const ALEX_WINDOW: V3 = [2.9, 0, 3.15];

/** SCENE 5 — THE WINDOW (54–73 s): slow approach, the clone under the lamp, head turn, smile, message. */
export const scene5 = (t: number, w: World) => {
  const a = w.alex;
  const p = path(t, [[54.0, [-0.9, 0, 0.1]], [56.4, [1.6, 0, 1.6]], [58.4, ALEX_WINDOW]], 0.8);
  a.pos = p.pos;
  a.phase = p.phase;
  a.gait = p.speed * 0.33;
  a.rotY = t < 58.4 ? p.heading : keys(t, [[58.4, p.heading], [59.0, 0.08]]);
  a.lean = 0.05;
  const head: V3 = [L.cloneYard[0], 2.0, L.cloneYard[2]];
  const reveal = cue("s5_reveal");
  a.headYaw = t > 58.4 ? headYawTo(a.pos, a.rotY, head) : 0;
  a.headPitch = 0.05;
  const fear = ramp(t, reveal, reveal + 0.25);
  a.face.eyeOpen = 1 + 0.32 * fear;
  a.face.pupilScale = 1 - 0.3 * fear;
  a.face.browY = 0.9 * fear;
  a.face.browAngle = 0.7 * fear;
  a.face.mouth = fear > 0.5 ? "o" : "neutral";
  a.face.mouthOpen = 0.5 * fear;
  a.face.pupilX = t > 58.4 ? 0.25 : 0;
  a.face.blink = fear > 0.5 ? 0 : blinkAt(t, 5);
  // slight backing away as he sees the smile
  if (t > ln("5_3").start + 1.2) a.pos = [a.pos[0], 0, a.pos[2] - keys(t, [[ln("5_3").start + 1.2, 0], [ln("5_3").start + 2.2, 0.25]])];

  // the clone: sideways at first, head turns, then body, then smile
  const c = w.clone;
  c.visible = t >= reveal - 0.05; // hidden until the lamp flickers on
  c.pos = L.cloneYard;
  const toWindow = yawTo(c.pos, [ALEX_WINDOW[0], 2, ALEX_WINDOW[2]]);
  const turn = cue("s5_turn");
  c.rotY = keys(t, [[turn + 1.5, toWindow + 1.35], [turn + 2.6, toWindow]]);
  c.headYaw = keys(t, [[turn, 0], [turn + 1.6, -1.25], [turn + 2.6, 0]]);
  c.headPitch = keys(t, [[turn, 0.05], [turn + 1.6, -0.04]]);
  const smile = ramp(t, turn + 1.7, turn + 3.0);
  c.face.mouth = smile > 0.02 ? "grin" : "neutral";
  c.face.smile = smile;
  c.face.mouthOpen = 0.6 * ramp(t, turn + 2.6, turn + 3.4);
  c.face.browAngle = -0.35;
  c.face.browY = -0.25;
  c.face.eyeOpen = 0.9;
  c.face.pupilScale = 0.78;
  c.face.pupilX = keys(t, [[turn, 0.8], [turn + 0.8, -0.9], [turn + 2.6, 0]]);
  c.face.blink = 0; // the clone never blinks
  const typing = t > cue("s5_type") - 0.6;
  c.armL = typing ? [-1.05, 0.25] : [0, 0];
  c.armR = typing ? [-1.05 + Math.sin(t * 22) * 0.06, 0.25] : [0, 0];

  w.tags.clone = (t > reveal + 0.4 && t < turn) || t > cue("s5_type") - 0.3 ? 1 : 0;
  w.chat = { show: ramp(t, cue("s5_type"), cue("s5_type") + 0.25), typing: t < cue("s5_msg"), text: "You're not supposed to be inside." };
  // lamp is dead until the reveal, then flickers on
  const fl = noise1(t * 18, 2) > 0.2 ? 1 : 0.25;
  w.lights.lamp = t < reveal ? 0.0 : t < reveal + 0.5 ? fl : 1;
  w.lights.bulb = 0.7;
  w.lights.cloneFill = t >= reveal ? 1 : 0;
  w.exposure = t < reveal ? 1.9 : 1.6;
  w.lights.hall = 0.3;
  w.lights.monitor = 0.5;
  w.screen.mode = "warn";
  w.screen.t = 10;
  w.screen.glow = 0.6;
  w.fog = 0.05;

  const win = ALEX_WINDOW;
  w.cam = shots(t, [
    [54, (_t, lt) => ({ pos: vkeys(lt, [[0, [-2.7, 1.55, 3.3]], [3.5, [-1.6, 1.7, 3.2]]]), look: [a.pos[0], 1.85, a.pos[2]] as V3, fov: 38, roll: 0 })],
    [57.5, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.75, 2.3, 1.7]], [2.8, [3.7, 2.25, 2.2]]]), look: [4.6, 1.3, 11] as V3, fov: 40, roll: 0 })],
    [reveal, (_t, lt) => ({ pos: vkeys(lt, [[0, [8.2, 1.9, 15.4]], [2.6, [7.9, 1.95, 15.0]]]), look: vkeys(lt, [[0, [4.6, 1.95, 10.2]], [2.6, [4.7, 2.0, 10.3]]]), fov: 26, roll: 0 })],
    [turn, (_t, lt) => ({ pos: vkeys(lt, [[0, [4.32, 2.05, 8.75]], [3.0, [4.45, 2.02, 9.15]]]), look: [4.75, 2.0, 10.4] as V3, fov: 34, roll: 0 })],
    [ln("5_4").start - 0.4, (_t, lt) => ({ pos: vkeys(lt, [[0, [win[0] - 0.05, 1.95, 5.9]], [2.0, [win[0] - 0.05, 1.97, 5.4]]]), look: [win[0], 1.98, win[2] - 0.2] as V3, fov: 34, roll: 0 })],
    [cue("s5_type") - 0.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.3, 2.0, 2.75]], [5.3, [3.55, 2.02, 3.5]]], (x) => x), look: [4.75, 2.35, 10.4] as V3, fov: keys(lt, [[0, 32], [5.3, 26]]), roll: 0 })],
  ]);
  const h = handheld(t, 0.008, 10);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1], w.cam.pos[2] + h[2]];
};
