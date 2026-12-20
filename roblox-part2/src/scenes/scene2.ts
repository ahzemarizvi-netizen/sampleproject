import { blinkAt, handheld, keys, path, vkeys } from "../animations/keys";
import { L } from "../environments/layout";
import { cue, noise1, ramp } from "../lib/time";
import { around, AT_PANEL, head, STOP } from "./p2";
import { shots, type World } from "./types";

/** SCENE 2 (5–12 s): the front-door camera. Nothing. Nobody outside. */
export const scene2 = (t: number, w: World) => {
  const panel = cue("s2_panel"), feed = cue("s2_feed"), feedEnd = cue("s2_feedEnd");
  const a = w.alex;
  const p = path(t, [[5.0, STOP], [5.9, AT_PANEL]], 0.8);
  a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.5;
  a.rotY = t < 5.9 ? keys(t, [[4.9, 0.9], [5.3, p.heading]]) : t < feedEnd ? keys(t, [[5.9, p.heading], [6.2, 0]]) : keys(t, [[feedEnd, 0], [feedEnd + 0.5, Math.PI - 0.3]]);
  a.armR = t > panel - 0.35 && t < panel + 0.5 ? [keys(t, [[panel - 0.35, 0], [panel, -1.35], [panel + 0.5, -1.2]]), -0.15] : [0, 0.05];
  a.headPitch = 0.05;
  a.face.eyeOpen = 1.15; a.face.browY = 0.5; a.face.browAngle = 0.5; a.face.mouth = "worried"; a.face.mouthOpen = 0.12;
  a.face.blink = blinkAt(t, 3);
  const relief = ramp(t, feedEnd, feedEnd + 0.5);
  a.face.browY = 0.5 - 0.2 * relief;
  w.panel.on = ramp(t, panel, panel + 0.15);
  w.cctv = t >= feed && t < feedEnd ? 1 : 0;
  w.doorAngle = 0;
  w.lights.bulb = 0.55;
  w.lights.porch = 0.55 + 0.2 * (noise1(t * 6, 2) > -0.4 ? 1 : 0.3);
  w.lights.lamp = 0.9;
  w.exposure = w.cctv ? 2.2 : 1.7;

  const h = head(a);
  const [px, py, pz] = L.doorCam;
  w.cam = shots(t, [
    // he walks to the panel by the door
    [5.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.3, 2.3, 0.1]], [2.0, [0.9, 2.2, 0.5]]]), look: vkeys(lt, [[0, [a.pos[0], 1.6, a.pos[2]]], [1.4, [px + 0.15, py, pz]]]), fov: 38, roll: 0 })],
    // the CCTV feed: porch, path, yard — empty (a static security camera with one digital zoom step)
    [feed, (_t, lt) => {
      const z = lt > 2.2 ? 0.82 : 1;
      return { pos: L.cctv, look: [-0.4, 0.5, 9.0], fov: 48 * z, roll: 0 };
    }],
    // back on him: relief that doesn't last
    [feedEnd, (_t, lt) => ({ pos: around(h, Math.PI - 0.3, keys(lt, [[0, 2.1], [1.0, 1.9]]), 0.0), look: [h[0], h[1] - 0.1, h[2]], fov: 32, roll: 0 })],
  ]);
  if (!w.cctv) {
    const hh = handheld(t, 0.008, 2);
    w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
  }
};
