import { scene1 } from "./scene1";
import { scene2 } from "./scene2";
import { scene3 } from "./scene3";
import { scene4 } from "./scene4";
import { scene5 } from "./scene5";
import { scene6 } from "./scene6";
import { baseWorld, type World } from "./types";

const SCENES: [number, (t: number, w: World) => void][] = [
  [0, scene1], [10, scene2], [24, scene3], [39, scene4], [54, scene5], [73, scene6],
];

/** The single source of truth: everything on screen is a pure function of time. */
export const direct = (t: number): World => {
  const w = baseWorld(t);
  let fn = SCENES[0][1];
  for (const [start, f] of SCENES) if (t >= start) fn = f;
  fn(t, w);
  return w;
};

export const sceneIndex = (t: number) => SCENES.filter(([s]) => t >= s).length;
