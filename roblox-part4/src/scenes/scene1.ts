import { vkeys } from "../animations/keys";
import { shake } from "./cam";
import { headOf, stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 1 (0–5 s): locked out of his own house — and his name tag is just "▒▒▒▒". */
export const scene1 = (t: number, w: World) => {
  stage(t, w);
  const h = headOf(w.alex);
  w.cam = shots(t, [
    // where Part 3 ended: outside his own front door; he backs away from it
    [0, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.3, 2.25, 7.3]], [2.5, [2.15, 2.2, 7.05]]]), look: [0.15, 2.05, 4.4], fov: 44, roll: 0 })],
    // his face, and the nameless tag over it
    [2.5, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.55, 2.45, 4.25]], [2.5, [1.45, 2.42, 4.35]]]), look: [h[0], h[1] + 0.3, h[2]], fov: 40, roll: 0 })],
  ]);
  shake(t, w, 0.007, 1);
};
