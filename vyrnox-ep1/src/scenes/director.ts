import { baseWorld } from "./base";
import { scene1 } from "./scene1";
import { scene2 } from "./scene2";
import { scene3 } from "./scene3";
import { scene4 } from "./scene4";
import { scene5 } from "./scene5";
import { scene6 } from "./scene6";
import type { World } from "./types";

export const SCENE_STARTS = [0, 7, 17, 29, 41, 53];
const SCENES: ((t: number, w: World) => void)[] = [scene1, scene2, scene3, scene4, scene5, scene6];

/** Single source of truth: everything on screen is a pure function of time. */
export const direct = (t: number): World => {
  const w = baseWorld(t);
  let i = 0;
  while (i < SCENE_STARTS.length - 1 && t >= SCENE_STARTS[i + 1]) i++;
  SCENES[i](t, w);
  return w;
};
