import { blinkAt, handheld, keys, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, ramp, type V3 } from "../lib/time";
import { around, head } from "./p2";
import { atDesk } from "./scene3";
import { shots, type World } from "./types";

/** SCENE 4 (20–28 s): a new message: "WHY ARE YOU STILL INSIDE?" */
export const scene4 = (t: number, w: World) => {
  const msg = cue("s4_msg");
  const a = w.alex;
  atDesk(w);
  const k = ramp(t, msg, msg + 0.2);
  a.lean = 0.1 + 0.08 * ramp(t, 20.5, 22.5) - 0.12 * k;
  a.face.eyeOpen = 1.05 + 0.25 * k; a.face.browY = 0.3 + 0.55 * k; a.face.browAngle = 0.35 + 0.35 * k;
  a.face.mouth = k > 0.5 ? "o" : "neutral"; a.face.mouthOpen = 0.35 * k; a.face.pupilScale = 1 - 0.25 * k;
  a.face.pupilY = 0.3; a.face.blink = k > 0.5 ? 0 : blinkAt(t, 6);
  a.face.pupilX = t > msg + 2.5 ? keys(t, [[msg + 2.5, -0.4], [msg + 3.3, 0.4], [msg + 4.1, -0.2]]) : 0;
  w.screen.mode = t < msg ? "chat" : "msg";
  w.screen.t = t - msg;
  w.screen.glow = 1;
  w.lights.monitor = t < msg ? 1 : 1.35;
  w.lights.bulb = 0.3;
  w.exposure = 1.75;

  const [mx, my, mz] = L.monitor.pos;
  const screen: V3 = [mx, my, mz];
  // the monitor close-up is his point of view: hide him so he never blocks the lens
  if (t >= msg - 0.1 && t < 25.6) a.visible = false;
  const h = head(a);
  w.cam = shots(t, [
    [20, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx + 1.6, 2.6, mz + 3.1]], [2.9, [mx + 1.2, 2.5, mz + 2.6]]]), look: vkeys(lt, [[0, [mx, 1.55, mz]], [2.9, screen]]), fov: 36, roll: 0 })],
    [msg - 0.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx, my + 0.04, mz + 2.4]], [2.4, [mx, my, mz + 1.85]]], (x) => 1 - Math.pow(1 - x, 4)), look: [mx, my, mz], fov: 40, roll: 0 })],
    // reading it: lit by the screen, from just above the monitor
    [25.6, (_t, lt) => ({ pos: vkeys(lt, [[0, around(h, Math.PI + 0.75, 2.1, 0.05)], [2.4, around(h, Math.PI + 0.75, 1.85, 0.05)]]), look: [h[0], h[1] - 0.08, h[2]], fov: 32, roll: 0 })],
  ]);
  const hh = handheld(t, 0.006, 4);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
