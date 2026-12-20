import { vkeys } from "../animations/keys";
import { cue } from "../lib/time";
import { shake } from "./cam";
import { stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 6 (36–44 s): he respawns — with his name. But there can only be one Alex. */
export const scene6 = (t: number, w: World) => {
  stage(t, w);
  w.cam = shots(t, [
    // low, in front of the pad: the beam flares and he drops back in
    [36, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.85, 0.8, 13.4]], [1.2, [0.8, 0.85, 13.6]]]), look: [0, 1.7, 16], fov: 46, roll: 0 })],
    // the tag over his head decodes back to "Alex"
    [37.2, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.5, 2.45, 14.65]], [3.0, [0.45, 2.5, 14.85]]]), look: [0, 2.6, 16], fov: 34, roll: 0 })],
    // side-on: two players called Alex
    [40.2, (_t, lt) => ({ pos: vkeys(lt, [[0, [7.0, 2.1, 14.3]], [3.8, [6.6, 2.05, 14.3]]]), look: [0.25, 1.75, 14.3], fov: 50, roll: 0 })],
  ]);
  shake(t, w, t > cue("s6_respawn") && t < cue("s6_respawn") + 0.3 ? 0.03 : 0.006, 6);
};
