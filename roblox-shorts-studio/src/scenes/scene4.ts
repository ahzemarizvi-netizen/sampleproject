import { blinkAt, handheld, keys, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, noise1, ramp, type V3 } from "../lib/time";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** SCENE 4 — THE DUPLICATE (39–54 s): server list, duplicate username, warning. */
export const scene4 = (t: number, w: World) => {
  const a = w.alex;
  const [mx, my, mz] = L.monitor.pos;
  a.pos = [mx + 0.05, 0, mz + 1.05];
  a.rotY = Math.PI;
  a.lean = 0.12;
  a.armL = [-0.95, -0.05];
  a.armR = [-0.95, -0.05];
  const dup = cue("s4_dup");
  const warn = cue("s4_warn");
  const turn = ln("4_4").end + 0.6;
  a.headPitch = 0.12;
  a.headYaw = t > turn ? keys(t, [[turn, 0], [turn + 1.4, -1.0]]) : 0;
  const shock = ramp(t, dup, dup + 0.2);
  const fear = ramp(t, warn, warn + 0.3);
  a.face.eyeOpen = 1 + 0.3 * Math.max(shock, fear);
  a.face.browY = 0.8 * Math.max(shock, fear);
  a.face.browAngle = 0.6 * fear + 0.3 * shock;
  a.face.mouth = fear > 0.5 ? "worried" : shock > 0.5 ? "o" : "neutral";
  a.face.mouthOpen = 0.3 * shock;
  a.face.pupilScale = 1 - 0.25 * fear;
  // eyes darting between the two rows
  a.face.pupilY = 0.35;
  a.face.pupilX = t > dup + 0.5 && t < warn ? Math.sign(noise1(t * 2.2, 9)) * 0.5 : t > turn ? keys(t, [[turn, 0], [turn + 0.6, -0.9]]) : 0;
  a.face.blink = Math.max(shock, fear) > 0.5 ? 0 : blinkAt(t, 4);

  w.screen.mode = t < dup - 0.2 ? "list" : t < warn ? "dup" : "warn";
  w.screen.t = t - (w.screen.mode === "list" ? 39 : w.screen.mode === "dup" ? dup - 0.2 : warn);
  w.screen.glow = 1;
  w.lights.monitor = w.screen.mode === "warn" ? 1.3 : 1;
  w.lights.alarm = w.screen.mode === "warn" ? 0.5 + 0.5 * Math.abs(Math.sin((t - warn) * 4)) : 0;
  w.lights.bulb = 0.5;
  w.lights.hall = 0.4;
  w.lights.lamp = 0;
  w.fog = 0.04;

  const screen: V3 = [mx, my, mz];
  // monitor zooms are Alex's point of view: hide his body so it never blocks the lens
  if ((t >= dup - 0.25 && t < ln("4_3").start - 0.2) || (t >= warn - 0.1 && t < turn - 0.3)) a.visible = false;
  w.cam = shots(t, [
    [39, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx + 1.35, 2.2, mz + 2.1]], [4.4, [mx + 0.95, 2.08, mz + 1.65]]]), look: vkeys(lt, [[0, [mx, 1.5, mz]], [4.4, screen]]), fov: 40, roll: 0 })],
    [dup - 0.25, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx, my + 0.06, mz + 2.1]], [2.2, [mx, my, mz + 1.3]]], (x) => 1 - Math.pow(1 - x, 4)), look: screen, fov: keys(lt, [[0, 40], [2.2, 34]]), roll: 0 })],
    [ln("4_3").start - 0.2, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx + 0.1, 2.12, mz - 0.28]], [2.4, [mx + 0.05, 2.1, mz - 0.15]]]), look: [mx + 0.05, 2.0, mz + 1.05] as V3, fov: 34, roll: 0 })],
    [warn - 0.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx, my + 0.1, mz + 2.2]], [2.6, [mx, my, mz + 1.25]]], (x) => 1 - Math.pow(1 - x, 3)), look: screen, fov: keys(lt, [[0, 42], [2.6, 33]]), roll: keys(lt, [[0, 0.04], [2.6, 0]]) })],
    [turn - 0.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx + 1.9, 1.95, mz + 0.05]], [2.5, [mx + 1.7, 1.97, mz + 0.25]]]), look: [mx + 0.05, 1.98, mz + 1.05] as V3, fov: 32, roll: 0 })],
  ]);
  const h = handheld(t, 0.006, 8);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1], w.cam.pos[2] + h[2]];
};
