import { vkeys } from "../animations/keys";
import { cue } from "../lib/time";
import { shake } from "./cam";
import { headOf, stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 4 (20–28 s): behind him the front door opens. "Where are you going, Alex?" He runs. */
export const scene4 = (t: number, w: World) => {
  stage(t, w);
  const a = w.alex, c = w.clone;
  const h = headOf(a), ch = headOf(c);
  w.cam = shots(t, [
    // him in the yard; the house behind him — the front door swings open
    [20, (_t, lt) => ({ pos: vkeys(lt, [[0, [-1.3, 1.75, 14.4]], [2.1, [-1.25, 1.75, 14.0]]]), look: [0.1, 1.75, 6.0], fov: 42, roll: 0 })],
    // in the lit doorway: it is wearing his name
    [22.1, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.75, 2.2, 5.35]], [2.1, [0.7, 2.18, 5.05]]]), look: [ch[0], ch[1] + 0.1, ch[2]], fov: 30, roll: 0 })],
    // he runs for the spawn
    [cue("s4_run"), () => ({ pos: [a.pos[0] - 0.75, 1.95, a.pos[2] + 2.9], look: [h[0], h[1] - 0.25, h[2]], fov: 40, roll: 0 })],
    // from beyond the pad: he reaches it; it is coming down the porch steps
    [26.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.4, 2.6, 21.5]], [2.0, [3.25, 2.55, 21.1]]]), look: [0.3, 1.3, 11.5], fov: 44, roll: 0 })],
  ]);
  shake(t, w, t > cue("s4_run") && t < 26 ? 0.016 : 0.007, 4);
};
