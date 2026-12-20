import { handheld } from "../animations/keys";
import type { V3 } from "../lib/time";
import type { World } from "./types";

/** add a little handheld drift to the active shot */
export const shake = (t: number, w: World, amp = 0.007, seed = 5) => {
  const h = handheld(t, amp, seed);
  w.cam.pos = [w.cam.pos[0] + h[0], w.cam.pos[1] + h[1], w.cam.pos[2] + h[2]] as V3;
};
