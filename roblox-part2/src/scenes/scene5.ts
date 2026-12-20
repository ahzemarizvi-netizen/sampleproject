import { blinkAt, handheld, keys, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, ramp } from "../lib/time";
import { around, head, scared } from "./p2";
import { atDesk } from "./scene3";
import { shots, type World } from "./types";

/** SCENE 5 (28–36 s): who sent it? The username is identical to his. */
export const scene5 = (t: number, w: World) => {
  const snd = cue("s5_sender");
  const a = w.alex;
  atDesk(w);
  a.lean = keys(t, [[28, 0.04], [30.5, 0.2]]);
  a.armR = [keys(t, [[28.4, -0.95], [29.0, -1.1]]), -0.05]; // reaches for the mouse
  const k = ramp(t, snd, snd + 0.25);
  scared(a, 0.35 + 0.65 * k);
  a.face.pupilY = 0.3; a.face.blink = k > 0.5 ? 0 : blinkAt(t, 7);
  a.headPitch = 0.1 - 0.06 * k;
  w.screen.mode = t < snd ? "msg" : "sender";
  w.screen.t = t < snd ? t - cue("s4_msg") : t - snd;
  w.screen.glow = 1;
  w.lights.monitor = 1.35;
  w.lights.bulb = 0.3;
  w.exposure = 1.75;

  const [mx, my, mz] = L.monitor.pos;
  if (t >= snd - 0.15 && t < 33.6) a.visible = false;
  const h = head(a);
  w.cam = shots(t, [
    // over his shoulder; he leans in to check the name
    [28, (_t, lt) => ({ pos: around(h, Math.PI + 0.75, keys(lt, [[0, 2.2], [3.1, 1.9]]), 0.05), look: [h[0], h[1] - 0.1, h[2]], fov: 32, roll: 0 })],
    // dramatic close-up on the username + profile card
    [snd - 0.15, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx, my + 0.05, mz + 2.2]], [0.5, [mx, my + 0.02, mz + 1.75]], [2.4, [mx, my, mz + 1.6]]], (x) => 1 - Math.pow(1 - x, 3)), look: [mx, my, mz], fov: keys(lt, [[0, 40], [0.5, 38]]), roll: keys(lt, [[0, 0.06], [0.5, 0.01]]) })],
    // his face, extreme close-up
    [33.6, (_t, lt) => ({ pos: around(h, Math.PI + 0.7, keys(lt, [[0, 1.9], [2.4, 1.5]]), 0.05), look: [h[0], h[1] - 0.05, h[2]], fov: 30, roll: 0 })],
  ]);
  const hh = handheld(t, 0.006, 5);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
