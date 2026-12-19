import { handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, mulberry32, ramp } from "../lib/time";
import { scared } from "./p2";
import { AT_WINDOW_OUT, bulbAt, CLONE_WIN, headOf, KNOCK } from "./p3";
import { cloneAtWindow } from "./scene6";
import { shots, type World } from "./types";

const GLYPHS = "▒▓░#@%&?";
/** his name tag scrambles into the masked name from Part 1 */
export const nameAt = (t: number) => {
  const n = cue("s7_name");
  if (t < n) return "Alex";
  if (t > n + 0.55) return "▒▒▒▒";
  const r = mulberry32(Math.floor(t * 30));
  return Array.from({ length: 4 }, () => GLYPHS[Math.floor(r() * GLYPHS.length)]).join("");
};

/** SCENE 7 (44–52 s): "[SERVER] Alex has left the game." And his name is gone. */
export const scene7 = (t: number, w: World) => {
  const name = cue("s7_name");
  const a = w.alex;
  const face = yawTo(AT_WINDOW_OUT, CLONE_WIN);
  if (t < 50.2) {
    a.pos = AT_WINDOW_OUT;
    a.rotY = keys(t, [[44.3, face], [45.3, 0.35]]); // turns away from the window, staring out into nothing
    a.headPitch = keys(t, [[45.6, 0], [46.2, -0.22], [48.6, -0.22], [49.0, 0.25]]); // up at the chat… then down at himself
  } else {
    const p = path(t, [[50.2, AT_WINDOW_OUT], [52.2, KNOCK]], 0.7);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.45;
    a.rotY = keys(t, [[50.2, 0.35], [50.6, p.heading]]);
    a.headPitch = 0.1;
  }
  scared(a, 1);
  a.face.blink = 0;
  a.face.pupilY = keys(t, [[45.6, 0], [46.0, -0.6], [48.6, -0.6], [49.0, 0.6]]);
  const hands = ramp(t, 49.0, 49.4) * (1 - ramp(t, 50.1, 50.4));
  a.armL = [-0.9 * hands - 0.1, 0.15 - 0.25 * hands]; a.armR = [-0.9 * hands - 0.1, 0.15 - 0.25 * hands]; // looks at his own hands
  cloneAtWindow(t, w);
  w.tags.alex = 1; w.tags.clone = 1;
  w.tagText = nameAt(t);
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.3; w.lights.porch = 0.5; w.lights.monitor = 0.8;
  w.fog = 0.06;
  w.exposure = 1.4; w.lights.moon = 0.6;

  const h = headOf(a);
  w.cam = shots(t, [
    // in front of him on the porch: the window and the other one behind him
    [44, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.55, 2.4, 7.3]], [3.4, [1.6, 2.35, 6.9]]]), look: [2.4, 2.25, 4.6], fov: 38, roll: 0 })],
    // his name tag
    [47.4, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.3, 2.95, 6.5]], [2.8, [2.25, 2.95, 6.25]]]), look: [h[0], h[1] + 0.75, h[2]], fov: 32, roll: 0 })],
    // tracking: he walks back to the front door
    [50.2, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.1, 2.15, 7.0]], [1.8, [1.4, 2.1, 6.8]]]), look: [h[0], 1.95, h[2]], fov: 38, roll: 0 })],
  ]);
  void name;
  const hh = handheld(t, 0.007, 8);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
