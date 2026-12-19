import { blinkAt, handheld, keys, vkeys, yawTo } from "../animations/keys";
import { cue, noise1, ramp } from "../lib/time";
import { talk } from "./lines";
import { around, CLONE_INSIDE, head, scared, STOP } from "./p2";
import { shots, type World } from "./types";

/** SCENE 1 (0–5 s): straight out of Part 1 — "Welcome home." Terror. A glitch, and he's gone. */
export const scene1 = (t: number, w: World) => {
  const spin = cue("spin");
  const gone = 2.55;
  const a = w.alex;
  a.pos = STOP;
  a.rotY = yawTo(STOP, CLONE_INSIDE);
  scared(a, 1);
  a.face.blink = 0;
  a.face.pupilX = t < gone ? 0 : keys(t, [[gone, 0], [gone + 0.3, -0.8], [3.4, 0.8], [4.2, 0]]);
  a.headYaw = t < gone ? 0 : keys(t, [[gone, 0], [gone + 0.35, -0.7], [3.4, 0.75], [4.3, 0.1]]);
  a.headRoll = 0.015 * Math.sin(t * 31);
  a.lean = -0.1 * ramp(t, spin, spin + 0.2);
  a.armL = [-0.3 * ramp(t, spin, spin + 0.3), 0.12];
  a.armR = [-0.3 * ramp(t, spin, spin + 0.3), 0.12];
  if (t > gone + 0.2) a.face.blink = blinkAt(t, 2);

  const c = w.clone;
  c.visible = t < gone;
  c.pos = CLONE_INSIDE;
  c.rotY = yawTo(CLONE_INSIDE, STOP);
  c.face.mouth = "grin"; c.face.smile = 1;
  c.face.mouthOpen = 0.25 + 0.5 * talk(t, "1_0");
  c.face.browAngle = -0.4; c.face.browY = -0.3; c.face.eyeOpen = 0.88; c.face.pupilScale = 0.72; c.face.pupilY = -0.1;
  c.headRoll = keys(t, [[0, -0.12], [1.2, -0.16]]);

  // Part 1 left the red alarm pulsing and the bulb dead; when it vanishes the bulb stutters back
  w.lights.alarm = t < gone ? 0.3 + 0.3 * Math.abs(Math.sin(t * 3)) : 0;
  w.lights.bulb = t < gone ? 0 : t < gone + 0.5 ? (noise1(t * 25, 3) > 0 ? 0.6 : 0) : 0.55;
  w.screen.mode = "chat"; w.screen.glow = 1;
  w.doorAngle = t < gone ? 1.45 : keys(t, [[gone, 1.45], [gone + 0.22, 0]], (x) => x * x);
  w.doorRattle = t > gone + 0.22 && t < gone + 0.5 ? noise1(t * 60, 2) : 0;
  w.exposure = 1.8;

  const h = head(a);
  w.cam = shots(t, [
    // Part 1's last frame: the clone, grinning
    [0, (_t, lt) => ({ pos: vkeys(lt, [[0, [-1.0, 2.04, 1.3]], [1.2, [-1.05, 2.03, 1.15]]]), look: [-1.15, 2.0, 0.45], fov: 30, roll: 0 })],
    // his face: a fast push
    [1.15, (_t, lt) => ({ pos: around(h, a.rotY, keys(lt, [[0, 2.6], [1.3, 1.35]], (x) => 1 - Math.pow(1 - x, 3)), 0.02), look: [h[0], h[1] - 0.05, h[2]], fov: 30, roll: keys(lt, [[0, 0.03], [1.3, 0]]) })],
    // over his shoulder: nobody. The front door slams behind him.
    [gone, (_t, lt) => ({ pos: vkeys(lt, [[0, [-2.2, 2.05, -0.9]], [2.45, [-1.9, 2.0, -0.55]]]), look: [STOP[0], 1.65, STOP[2]], fov: 40, roll: 0 })],
  ]);
  const shake = t > gone + 0.2 && t < gone + 0.6 ? 0.03 : 0.008;
  const hh = handheld(t, shake, 1);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
