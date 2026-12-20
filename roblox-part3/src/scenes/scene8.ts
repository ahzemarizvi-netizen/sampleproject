import { handheld, headYawTo, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, noise1, ramp } from "../lib/time";
import { talk } from "./lines";
import { around, scared } from "./p2";
import { bulbAt, CLONE_LISTEN, CLONE_WIN, grin, headOf, KNOCK } from "./p3";
import { nameAt } from "./scene7";
import { shots, type World } from "./types";

/** SCENE 8 (52–60 s): he knocks on the front door, three times. "Hey… let me in." The whisper was him. */
export const scene8 = (t: number, w: World) => {
  const k1 = cue("s8_knock1"), k2 = cue("s8_knock2"), k3 = cue("s8_knock3"), wh = cue("s8_whisper");
  const a = w.alex;
  a.pos = KNOCK; a.rotY = Math.PI;
  scared(a, 0.8);
  a.face.blink = 0;
  a.face.mouthOpen = 0.2 + 0.4 * talk(t, "8_0");
  // knocking: the arm rises, three slow raps
  const knock = [k1, k2, k3].reduce((m, k) => Math.max(m, t >= k - 0.2 && t < k + 0.15 ? 1 - Math.abs(t - k) / 0.2 : 0), 0);
  const up = ramp(t, 52.0, 52.3) * (1 - ramp(t, k3 + 0.4, k3 + 0.8));
  a.armR = [-1.35 * up - 0.25 * knock, -0.12 * up];
  a.armL = [0, 0.1];
  a.lean = 0.06 * ramp(t, wh - 0.3, wh); // leans in to whisper through the door
  w.tags.alex = 1; w.tagText = nameAt(t);

  const c = w.clone;
  c.visible = true;
  const cp = path(t, [[50.4, CLONE_WIN], [53.4, CLONE_LISTEN]], 0.55);
  c.pos = cp.pos; c.phase = cp.phase; c.gait = cp.speed * 0.35;
  grin(c, keys(t, [[56.8, 0.7], [58.4, 1]]));
  c.rotY = t < 53.4 ? cp.heading : keys(t, [[53.4, cp.heading], [53.9, -2.44]]);
  c.headYaw = t < 53.9 ? 0 : keys(t, [[k3 - 0.1, 0], [k3 + 0.2, headYawTo(c.pos, -2.44, [0, 0, 3.9])], [56.6, headYawTo(c.pos, -2.44, [0, 0, 3.9])], [57.3, 0]]);
  c.headRoll = keys(t, [[56.8, -0.1], [58.6, -0.24]]);
  c.armL = [0, 0.05]; c.armR = [0, 0.05];
  w.tags.clone = t > 54 ? 1 : 0;

  w.doorRattle = [k1, k2, k3].reduce((m, k) => Math.max(m, t >= k && t < k + 0.18 ? 1 - (t - k) / 0.18 : 0), 0) * (noise1(t * 80, 1) > 0 ? 1 : -1);
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.35; w.lights.porch = 0.5; w.lights.monitor = 0.8;
  w.fog = 0.06;
  w.exposure = t < 54 ? 1.4 : 1.9;
  if (t < 54) w.lights.moon = 0.6;

  const ch = headOf(c);
  w.cam = shots(t, [
    // outside: he knocks on his own front door
    [52, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.2, 2.15, 6.95]], [2.0, [2.05, 2.1, 6.7]]]), look: [0.1, 1.75, 4.2], fov: 42, roll: 0 })],
    // inside: the door rattles — and the other one, right beside it, listening
    [54.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.05, 1.9, 0.75]], [2.9, [0.15, 1.88, 1.1]]]), look: [0.8, 1.6, 3.6], fov: 40, roll: 0 })],
    // its face: the grin
    [56.9, (_t, lt) => ({ pos: around(ch, c.rotY, keys(lt, [[0, 1.75], [2.45, 1.4]]), -0.03), look: [ch[0], ch[1] - 0.06, ch[2]], fov: 30, roll: 0 })],
  ]);
  void scared; void yawTo;
  const hh = handheld(t, 0.006, 9);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
