import { blinkAt, handheld, keys, path, vkeys } from "../animations/keys";
import { cue, noise1, ramp, type V3 } from "../lib/time";
import { ln } from "./lines";
import { shots, type World } from "./types";

const knocks = () => [cue("s3_knock1"), cue("s3_knock2"), cue("s3_knock3")];
/** 0..1 impulse that decays after each knock */
export const knockPulse = (t: number) => knocks().reduce((m, k) => Math.max(m, t >= k && t < k + 0.35 ? 1 - (t - k) / 0.35 : 0), 0);

/** SCENE 3 — THE PHOTOGRAPHS (24–39 s): hallway gallery, confusion, three knocks, the whisper. */
export const scene3 = (t: number, w: World) => {
  const a = w.alex;
  const p = path(t, [[24.0, [0, 0, -1.6]], [27.6, [0, 0, -6.2]]], 0.85);
  a.pos = p.pos;
  a.phase = p.phase;
  a.gait = p.speed * 0.42;
  a.rotY = Math.PI;
  const k1 = cue("s3_knock1");
  // look left/right at the photos while walking, then confusion, then snap towards the door
  a.headYaw = t < k1 - 0.1 ? keys(t, [[24.4, 0], [25.2, 0.9], [26.2, -0.9], [27.2, 0.8], [28.6, 0.7], [29.4, -0.4], [30.2, 0]]) : keys(t, [[k1 - 0.1, 0], [k1 + 0.25, 1.15]]);
  a.headRoll = keys(t, [[29.4, 0], [29.9, 0.22], [31.0, 0.22], [31.5, 0]]);
  const confused = ramp(t, 28.8, 29.3);
  const scared = ramp(t, k1, k1 + 0.2);
  a.face.browAngle = 0.6 * confused + 0.4 * scared;
  a.face.browY = scared ? 0.9 : 0.2 * confused;
  a.face.mouth = scared > 0.5 ? "o" : confused > 0.5 ? "worried" : "neutral";
  a.face.mouthOpen = 0.35 * scared;
  a.face.eyeOpen = 1 + 0.25 * scared;
  a.face.pupilX = confused > 0 && scared === 0 ? noise1(t * 3, 3) * 0.8 : 0;
  a.face.blink = blinkAt(t, 3);

  const pulse = knockPulse(t);
  w.doorRattle = pulse * Math.sin(t * 80) * 2;
  // the door moves slightly on the whisper
  const wh = cue("s3_whisper");
  w.doorAngle = keys(t, [[wh + 0.4, 0], [wh + 0.9, 0.05], [wh + 1.6, 0.02], [wh + 2.2, 0.0]]);
  w.lights.bulb = 0.95;
  w.lights.hall = 0.9 - pulse * 0.3;
  w.lights.lamp = 0.5;
  w.screen.mode = "off";
  w.fog = 0.045;
  // the door shots are lit by a practical near the door and lifted in exposure
  if (t >= k1 - 0.45) { w.lights.doorKey = 1; w.exposure = 2.1; }

  w.cam = shots(t, [
    [24, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.35, 2.25, -11.2]], [3.4, [0.2, 2.0, -9.6]]]), look: vkeys(lt, [[0, [0, 1.6, -2.5]], [3.4, [0, 1.75, -4]]]), fov: 42, roll: 0 })],
    [cue("s3_photosClose"), (_t, lt) => ({ pos: vkeys(lt, [[0, [0.1, 1.78, -3.8]], [2.2, [0.05, 1.8, -8.4]]], (x) => x), look: vkeys(lt, [[0, [-1.25, 1.75, -4.6]], [2.2, [-1.25, 1.8, -9.0]]], (x) => x), fov: 34, roll: 0 })],
    [ln("3_1").start + 1.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.45, 2.05, -8.0]], [2.6, [0.25, 2.03, -7.65]]]), look: [0, 2.02, -6.2] as V3, fov: 30, roll: 0 })],
    [k1 - 0.45, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.5, 1.5, 0.9]], [3.6, [0.3, 1.45, 1.6]]]), look: [0, 1.35, 4] as V3, fov: 40, roll: 0 })],
    [wh - 1.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.1, 1.35, 2.0]], [4.2, [0.25, 1.15, 3.05]]]), look: vkeys(lt, [[0, [0, 1.3, 4]], [4.2, [0.55, 1.12, 4]]]), fov: 36, roll: 0 })],
  ]);
  // a tiny camera bump on each knock (no excessive shake)
  const h = handheld(t, 0.01, 6);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1] + pulse * 0.012, w.cam.pos[2] + h[2]];
};
