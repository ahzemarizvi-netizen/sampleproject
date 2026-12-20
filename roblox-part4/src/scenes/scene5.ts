import { vkeys } from "../animations/keys";
import { cue } from "../lib/time";
import { shake } from "./cam";
import { headOf, stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 5 (28–36 s): if he respawns, the game gives him his name back. RESET CHARACTER? — YES. */
export const scene5 = (t: number, w: World) => {
  stage(t, w);
  const a = w.alex;
  const h = headOf(a);
  w.cam = shots(t, [
    // over his shoulder in the beam: it is still coming
    [28, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.55, 2.55, 17.6]], [2.0, [0.5, 2.5, 17.35]]]), look: [0.25, 1.6, 9.0], fov: 44, roll: 0 })],
    // his face in the cyan light — the reset menu
    [30.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.4, 2.3, 14.2]], [2.5, [0.38, 2.28, 14.4]]]), look: [h[0], h[1] - 0.12, h[2]], fov: 40, roll: 0 })],
    // wide: he breaks apart into cubes; it stops dead
    [cue("s5_yes") + 0.05, (_t, lt) => ({ pos: vkeys(lt, [[0, [-3.2, 2.1, 18.8]], [3.5, [-3.05, 2.05, 18.45]]]), look: [0.1, 1.0, 14.6], fov: 44, roll: 0 })],
  ]);
  shake(t, w, t > cue("s5_reset") && t < cue("s5_reset") + 0.4 ? 0.03 : 0.006, 5);
};
