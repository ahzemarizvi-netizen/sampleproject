import type { V3 } from "../lib/time";

/** World layout (1 unit ≈ 1 m). Front of the house faces +z. */
export const L = {
  ceiling: 3.4,
  frontZ: 4,
  sideX: 6,
  backZ: -12,
  partitionZ: -3,
  hallX: 1.25,
  door: { hingeX: -0.7, width: 1.4, height: 2.6 },
  window: { x0: 2.3, x1: 4.3, y0: 1.0, y1: 2.5 },
  desk: { pos: [-3.6, 0, -2.45] as V3 },
  monitor: { pos: [-3.6, 1.32, -2.62] as V3, w: 0.96, h: 0.6 },
  clock: [0, 3.0, 3.88] as V3,
  lamppost: [5.4, 0, 11.2] as V3,
  cloneYard: [4.75, 0, 10.4] as V3,
  spawn: [0, 0, 16] as V3,
  bulb: [0.2, 3.05, 0.6] as V3,
  hallBulb: [0, 3.05, -7.5] as V3,
  /** Part 2: the bedroom door now closes the old hallway opening in the partition */
  bedDoor: { hingeX: -0.5, width: 1.0, height: 2.3 },
  /** Part 2: front-door camera panel on the wall left of the front door (screen faces into the room) */
  doorCam: [-1.45, 1.5, 3.78] as V3,
  /** Part 2: CCTV camera under the porch roof */
  cctv: [2.35, 2.85, 5.95] as V3,
};
