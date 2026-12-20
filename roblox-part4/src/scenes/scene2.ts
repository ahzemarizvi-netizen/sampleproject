import { vkeys } from "../animations/keys";
import { cue } from "../lib/time";
import { shake } from "./cam";
import { headOf, stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 2 (5–12 s): the door is locked. Through the window, the room is empty — it is gone. */
export const scene2 = (t: number, w: World) => {
  stage(t, w);
  const lock = cue("s2_lock"), rattle = cue("s2_rattle");
  // the handle won't turn
  w.doorRattle = t > rattle && t < lock + 0.12 ? Math.sin(t * 46) * (t > lock ? 1.6 : 0.7) : w.doorRattle;
  if (t < cue("s2_window")) w.lights.porch = 1.7; // the porch light right over the door
  else w.lights.bulb *= 1.6; // the empty room has to read through the glass
  const h = headOf(w.alex);
  w.cam = shots(t, [
    // side-on at the door: his hand on the knob, rattling it
    [5, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.95, 1.95, 6.05]], [2.9, [1.8, 1.9, 5.8]]]), look: [0.15, 1.7, 4.2], fov: 42, roll: 0 })],
    // along the porch to the front window: he presses his hands to the glass
    [cue("s2_window"), (_t, lt) => ({ pos: vkeys(lt, [[0, [4.35, 2.2, 6.2]], [2.2, [4.25, 2.18, 6.0]]]), look: [2.8, 1.85, 3.6], fov: 50, roll: 0 })],
    // from inside the empty room: his face at the glass
    [10.0, (_t, lt) => ({ pos: vkeys(lt, [[0, [2.6, 2.25, 2.55]], [2.0, [2.65, 2.25, 2.75]]]), look: [h[0], h[1] - 0.1, h[2]], fov: 40, roll: 0 })],
  ]);
  shake(t, w, t < 7.9 ? 0.009 : 0.006, 2);
};
