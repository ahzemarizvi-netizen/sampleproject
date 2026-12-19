import { blinkAt, handheld, keys, path, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, noise1, ramp } from "../lib/time";
import { around, AT_DESK, AT_PANEL, head } from "./p2";
import { shots, type World } from "./types";

/** At the desk: shared by scenes 3–5. */
export const atDesk = (w: World) => {
  const a = w.alex;
  a.pos = AT_DESK; a.rotY = Math.PI; a.lean = 0.1;
  a.armL = [-0.95, -0.05]; a.armR = [-0.95, -0.05];
  a.headPitch = 0.1;
};

/** SCENE 3 (12–20 s): back to the computer. Silence. The monitor flickers. */
export const scene3 = (t: number, w: World) => {
  const walk = cue("s3_walk"), fl = cue("s3_flicker");
  const a = w.alex;
  const arrive = 15.4;
  if (t < arrive) {
    const p = path(t, [[walk, AT_PANEL], [13.4, [-2.4, 0, 1.4]], [arrive, AT_DESK]], 0.8);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.5; a.rotY = t < walk + 0.4 ? keys(t, [[walk, 0], [walk + 0.4, p.heading]]) : p.heading;
    a.headYaw = keys(t, [[12.6, 0], [13.2, 0.6], [14.0, 0.6], [14.5, 0]]);
  } else {
    atDesk(w);
    a.rotY = keys(t, [[arrive, Math.PI - 0.2], [arrive + 0.4, Math.PI]]);
  }
  const jolt = ramp(t, fl, fl + 0.12);
  a.face.eyeOpen = 1.05 + 0.22 * jolt; a.face.browY = 0.25 + 0.5 * jolt; a.face.browAngle = 0.3 + 0.3 * jolt;
  a.face.mouth = jolt > 0.5 ? "o" : "neutral"; a.face.mouthOpen = 0.25 * jolt;
  a.face.blink = jolt > 0.5 ? 0 : blinkAt(t, 5);
  a.face.pupilY = t > arrive ? 0.3 : 0;
  // the flicker: screen bursts to static, the bulb stutters
  const inFl = t >= fl && t < fl + 0.75;
  w.screen.mode = inFl && noise1(t * 22, 4) > -0.3 ? "flicker" : "chat";
  w.screen.t = t - fl;
  w.screen.glow = inFl ? (noise1(t * 30, 6) > 0 ? 1 : 0.15) : 1;
  w.lights.bulb = inFl ? (noise1(t * 26, 9) > 0.2 ? 0.55 : 0.05) : t > fl ? 0.3 : 0.55;
  w.lights.monitor = 1;
  w.exposure = 1.75;

  const h = head(a);
  const [mx, my, mz] = L.monitor.pos;
  w.cam = shots(t, [
    // tracking him back across the room
    [12, (_t, lt) => ({ pos: vkeys(lt, [[0, [-2.0, 2.05, -1.7]], [3.4, [-2.2, 2.0, -1.2]]]), look: [a.pos[0], 1.6, a.pos[2]], fov: 42, roll: 0 })],
    // side-on at the desk, his face in the monitor light; the silence
    [arrive, (_t, lt) => ({ pos: around(h, Math.PI + 0.75, keys(lt, [[0, 2.15], [fl - arrive, 1.9]]), 0.0), look: [h[0], h[1] - 0.1, h[2]], fov: 32, roll: 0 })],
    // the flicker, from behind his shoulder
    [fl - 0.05, (_t, lt) => ({ pos: vkeys(lt, [[0, [mx, my + 0.1, mz + 2.3]], [2.9, [mx, my + 0.05, mz + 1.8]]]), look: [mx, my, mz], fov: 38, roll: keys(lt, [[0, 0.03], [0.6, 0]]) })],
  ]);
  if (t >= fl - 0.05) a.visible = false;
  const hh = handheld(t, t > fl && t < fl + 0.5 ? 0.025 : 0.007, 3);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
