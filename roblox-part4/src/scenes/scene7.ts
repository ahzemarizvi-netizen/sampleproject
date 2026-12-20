import { vkeys } from "../animations/keys";
import { cue } from "../lib/time";
import { shake } from "./cam";
import { CLONE_STOP, headOf, stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 7 (44–52 s): "Welcome… home…" The other one breaks apart into static. The house goes dark. */
export const scene7 = (t: number, w: World) => {
  stage(t, w);
  const ch = headOf(w.clone);
  w.cam = shots(t, [
    // its face, glitching
    [44, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.68, 2.1, 14.15]], [1.6, [0.66, 2.08, 13.95]]]), look: [CLONE_STOP[0], ch[1] - 0.02, CLONE_STOP[2]], fov: 30, roll: 0 })],
    // over his shoulder: it comes apart
    [cue("s7_break") - 0.04, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.7, 2.5, 17.4]], [3.0, [0.72, 2.45, 17.2]]]), look: [0.45, 1.2, 12.6], fov: 42, roll: 0 })],
    // the house: the lights die, the door swings shut
    [48.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [-1.0, 2.1, 19.6]], [3.4, [-0.95, 2.1, 19.3]]]), look: [0.0, 1.9, 5.0], fov: 40, roll: 0 })],
  ]);
  shake(t, w, t > cue("s7_break") && t < cue("s7_break") + 0.35 ? 0.03 : 0.006, 7);
};
