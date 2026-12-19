import type { V3 } from "../lib/time";

/** VYRNØX bedroom layout (1 unit ≈ 1 m). Camera usually looks towards -z (desk wall). */
export const R = {
  x: 4, z: 4, h: 3.2,
  chair: [1.4, 0, -1.9] as V3,
  desk: [1.4, 0, -3.5] as V3,
  deskTop: 0.78,
  bed: [-2.3, 0, -2.4] as V3,
  door: { x: 4, z0: 0.4, z1: 1.7, h: 2.35 },
  window: { x: -4, z0: -0.4, z1: 2.6, y0: 0.9, y1: 2.6 },
  futureAlex: [0.25, 0, -3.05] as V3,
  mugRest: [2.05, 0.78, -3.1] as V3,
  phoneRest: [0.75, 0.79, -3.2] as V3,
};
