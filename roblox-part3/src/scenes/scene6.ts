import { handheld, keys, path, vkeys, yawTo } from "../animations/keys";
import { cue, ramp } from "../lib/time";
import { around, scared } from "./p2";
import { AT_WINDOW_OUT, bulbAt, CLONE_WIN, CLONE_WIN_YAW, grin, headOf, PORCH } from "./p3";
import { alexOut, frontDoor } from "./scene5";
import { shots, type World } from "./types";

/** the other one at the window, waving (scenes 6–7) */
export const cloneAtWindow = (t: number, w: World) => {
  const c = w.clone;
  const wave = cue("s6_wave");
  c.visible = true;
  const p = path(t, [[cue("s6_slam") + 0.3, [0.2, 0, 2.5]], [39.4, [2.3, 0, 3.0]], [40.4, CLONE_WIN]], 0.55);
  c.pos = p.pos; c.phase = p.phase; c.gait = p.speed * 0.4;
  c.rotY = t < 40.4 ? keys(t, [[40.1, p.heading], [40.5, CLONE_WIN_YAW]]) : CLONE_WIN_YAW;
  grin(c, 1);
  c.headRoll = -0.14;
  const up = ramp(t, wave - 0.35, wave) * (1 - ramp(t, 50.0, 50.4));
  c.armR = [-2.55 * up, 0.05 + up * (0.25 + 0.3 * Math.sin((t - wave) * 7))];
  c.armL = [0, 0.05];
};

/** SCENE 6 (36–44 s): he steps outside — the door slams. Through the window, it waves. */
export const scene6 = (t: number, w: World) => {
  const turn = cue("s6_turn"), slam = cue("s6_slam");
  const a = w.alex;
  if (t < 39.3) {
    alexOut(t, w);
    if (t > turn) { a.pos = PORCH; a.gait = 0; a.rotY = keys(t, [[turn, 0], [turn + 0.6, Math.PI - 0.05]]); }
  } else {
    const p = path(t, [[39.3, PORCH], [40.9, AT_WINDOW_OUT]], 0.7);
    a.pos = p.pos; a.phase = p.phase; a.gait = p.speed * 0.4;
    const face = yawTo(AT_WINDOW_OUT, CLONE_WIN);
    a.rotY = t < 40.6 ? keys(t, [[39.3, Math.PI - 0.05], [39.6, p.heading], [40.6, face]]) : face;
  }
  scared(a, 1);
  a.face.blink = 0;
  a.armL = [-0.1, 0.12]; a.armR = [-0.1, 0.12];
  a.lean = t > slam && t < slam + 0.5 ? -0.12 * (1 - (t - slam) / 0.5) : 0;

  if (t < slam + 0.3) {
    const c = w.clone;
    c.visible = true; c.pos = [0.2, 0, 2.5]; c.rotY = yawTo(c.pos, a.pos);
    grin(c, 1); c.headRoll = -0.2;
  } else cloneAtWindow(t, w);
  w.tags.clone = t > 40 ? 1 : 0;
  w.doorAngle = t < slam ? frontDoor(t) : keys(t, [[slam, 1.35], [slam + 0.18, 0]], (x) => x * x);
  w.doorRattle = t > slam + 0.18 && t < slam + 0.5 ? Math.sin(t * 120) : 0;
  w.lights.bulb = bulbAt(t); w.lights.doorKey = 0.3; w.lights.porch = 0.5; w.lights.monitor = 0.8;
  w.fog = 0.06;
  w.exposure = 1.4; w.lights.moon = 0.6;

  const h = headOf(a), ch = headOf(w.clone);
  w.cam = shots(t, [
    // outside, facing the house: he comes out of the doorway into the fog — it stands in the hall behind him
    [36, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.95, 2.0, 7.7]], [1.64, [0.85, 1.98, 7.35]]]), look: [0.15, 1.75, 4.3], fov: 36, roll: 0 })],
    // behind him: he turns back — and the door slams in his face
    [turn, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.05, 2.15, 5.4]], [2.5, [1.95, 2.1, 5.25]]]), look: [0.05, 1.85, 4.45], fov: 40, roll: 0 })],
    // past his shoulder, through the window: it is inside, at the glass
    [39.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.6, 2.35, 6.45]], [3.0, [3.5, 2.3, 6.2]]]), look: [2.55, 1.95, 3.9], fov: 50, roll: 0 })],
    // through the glass: the grin, the slow wave
    [42.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.85, 2.25, 5.6]], [1.4, [2.88, 2.22, 5.4]]]), look: [ch[0], ch[1] - 0.15, ch[2]], fov: 26, roll: 0 })],
  ]);
  void around; void h;
  const sh = t > slam && t < slam + 0.35 ? 0.035 : 0.007;
  const hh = handheld(t, sh, 7);
  w.cam.pos = [w.cam.pos[0] + hh[0], w.cam.pos[1] + hh[1], w.cam.pos[2] + hh[2]];
};
