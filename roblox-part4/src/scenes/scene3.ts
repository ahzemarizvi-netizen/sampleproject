import { vkeys } from "../animations/keys";
import { cue } from "../lib/time";
import { shake } from "./cam";
import { headOf, stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 3 (12–20 s): "Then I saw it." The spawn point where he first joined. He walks to it. */
export const scene3 = (t: number, w: World) => {
  stage(t, w);
  const a = w.alex;
  const h = headOf(a);
  w.cam = shots(t, [
    // from the yard: he turns from the window — something is glowing behind us
    [12, (_t, lt) => ({ pos: vkeys(lt, [[0, [3.4, 2.1, 8.2]], [1.6, [3.35, 2.1, 7.9]]]), look: [2.75, 1.95, 4.6], fov: 36, roll: 0 })],
    // his eyeline: the spawn beam, far out in the fog
    [13.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.9, 2.3, 5.3]], [1.4, [1.8, 2.25, 5.8]]]), look: [0.1, 1.5, 16], fov: 32, roll: 0 })],
    // he steps off the porch, towards us
    [cue("s3_walk"), (_t, lt) => ({ pos: vkeys(lt, [[0, [1.9, 1.75, 11.4]], [2.5, [1.75, 1.75, 11.0]]]), look: [1.0, 1.35, 5.6], fov: 40, roll: 0 })],
    // walking with him, the beam's cyan on his face
    [17.4, () => ({ pos: [a.pos[0] + 0.55, 2.15, a.pos[2] + 2.5], look: [h[0], h[1] - 0.1, h[2]], fov: 36, roll: 0 })],
  ]);
  shake(t, w, 0.006, 3);
};
