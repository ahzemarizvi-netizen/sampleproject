import { vkeys } from "../animations/keys";
import { shake } from "./cam";
import { stage } from "./p4";
import { shots, type World } from "./types";

/** SCENE 8 (52–60 s): he leaves the server, and never joins again. Epilogue: someone new joins. */
export const scene8 = (t: number, w: World) => {
  stage(t, w);
  w.cam = shots(t, [
    // in the beam: he dissolves upward
    [52, (_t, lt) => ({ pos: vkeys(lt, [[0, [0.6, 2.0, 12.4]], [3.6, [0.55, 2.05, 12.8]]]), look: [0, 2.0, 16], fov: 42, roll: 0 })],
    // the dark house, the empty pad: it lights up for a new player
    [55.6, (_t, lt) => ({ pos: vkeys(lt, [[0, [1.2, 1.6, 21.5]], [1.7, [1.25, 1.65, 21.0]]]), look: [0.5, 1.8, 4.0], fov: 38, roll: 0 })],
    // the front window — someone is still home
    [57.3, (_t, lt) => ({ pos: vkeys(lt, [[0, [4.35, 2.05, 9.2]], [2.05, [4.3, 2.05, 8.6]]]), look: [3.8, 2.0, 4.0], fov: 28, roll: 0 })],
  ]);
  // the epilogue: the dark house has to read — thinner fog, lifted exposure
  if (t > 55.6) { w.fog = 0.032; w.exposure = t > 57.3 ? 1.85 : 1.75; }
  shake(t, w, 0.005, 8);
};
