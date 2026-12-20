import { handheld, keys, vkeys } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, headPos, heldPhone, seated } from "./base";
import { ln } from "./lines";
import { shots, type World } from "./types";

/** 0–7 s — HOOK: Alex in his neon room; Mom's voice arrives from 10 s in the future. */
export const scene1 = (t: number, w: World) => {
  w.chairRot = keys(t, [[0, -0.35], [2.2, 0.1]]);
  seated(w, t);
  const a = w.alex;
  const hear = cue("momFuture");
  const k = ramp(t, hear - 0.05, hear + 0.25);
  // casual: scrolling on his phone, then the head snaps to the door
  a.armR = [keys(t, [[0, -1.2], [hear, -1.2], [hear + 0.4, -0.55]]), keys(t, [[hear, -0.7], [hear + 0.4, 0.12]])];
  a.armL = [keys(t, [[0, -1.2], [hear, -1.2], [hear + 0.4, -0.55]]), keys(t, [[hear, -0.7], [hear + 0.4, 0.12]])];
  a.headPitch = keys(t, [[0, 0.3], [hear, 0.3], [hear + 0.3, -0.05]]);
  a.headYaw = keys(t, [[hear, 0], [hear + 0.35, 1.0], [ln("n2").start + 0.4, 1.0], [6.4, 0.3]]);
  a.face.eyeOpen = 1 + 0.3 * k;
  a.face.browY = 0.8 * k;
  a.face.mouth = k > 0.5 ? "o" : "smile";
  a.face.smile = 0.3;
  a.face.mouthOpen = 0.35 * k;
  a.face.pupilX = 0.6 * k;
  w.phone = { pos: heldPhone(a), rot: [keys(t, [[hear, -0.6], [hear + 0.4, -1.2]]), w.chairRot + Math.PI, 0], mode: t < hear ? "notif" : "off", lt: 0.5, buzz: 0 };
  w.echo = { strength: k * (1 - ramp(t, 6.2, 7)), color: "#2ef2ff" };
  w.holo = { mode: t < hear ? "idle" : "wave", lt: t - hear, alpha: 1 };
  w.doorOpen = 1;

  const h = headPos(w);
  w.cam = shots(t, [
    [0, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.4, 2.6, 2.6]], [3.4, [2.6, 2.05, 1.0]]]), look: vkeys(lt, [[0, [1.3, 1.2, -2.2]], [3.4, [1.4, 1.55, -2.0]]]), fov: 40, roll: keys(lt, [[0, 0.04], [3.4, 0]]) })],
    [hear - 0.05, (_t, lt) => ({ pos: around(h, w.chairRot + 0.55, keys(lt, [[0, 2.0], [3.7, 1.65]]), 0.02), look: [h[0], h[1] + 0.02, h[2]], fov: 32, roll: 0 })],
  ]);
  const hh = handheld(t, 0.01, 2);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
