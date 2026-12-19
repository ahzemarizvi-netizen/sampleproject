import { yawTo } from "../animations/keys";
import type { Pose } from "../characters/Blocky";
import { clamp, type V3 } from "../lib/time";
import { AT_DOOR } from "./p2";

/** Part 3 staging. Positions are on the floor; the porch deck outside the front door is 0.3 m up. */
export const PORCH_Y = 0.3;
/** floor height for a point (inside 0, on the porch 0.3, a short ramp across the threshold) */
export const floorAt = (z: number) => PORCH_Y * clamp((z - 3.95) / 0.35);
export const onFloor = (p: V3): V3 => [p[0], floorAt(p[2]), p[2]];
/** eye-level head point that follows the floor height */
export const headOf = (a: Pose, dy = 0): V3 => [a.pos[0] + Math.sin(a.rotY) * 0.04, 2.0 + a.pos[1] + dy, a.pos[2] + Math.cos(a.rotY) * 0.04];

/** where Part 2 left Alex: at the front door, turned round to face the room */
export const START = AT_DOOR;
export const START_YAW = Math.PI - 0.08;
/** back pressed against the front door */
export const BACK_ON_DOOR: V3 = [0.12, 0, 3.5];
/** beside the door, reaching for the handle (clear of the door's swing) */
export const BY_HANDLE: V3 = [1.25, 0, 3.3];
export const PORCH: V3 = [0.15, PORCH_Y, 5.0];
/** outside, looking in through the front window */
export const AT_WINDOW_OUT: V3 = [2.15, PORCH_Y, 4.75];
/** outside the front door, knocking */
export const KNOCK: V3 = [0.1, PORCH_Y, 4.5];

/** the other one: where it waits in the dark bedroom doorway, how close it gets, the window, by the door */
export const CLONE_DARK: V3 = [0.32, 0, -3.72];
export const CLONE_LIGHT: V3 = [0.22, 0, -1.9];
export const CLONE_NEAR: V3 = [0.18, 0, 1.0];
export const CLONE_CLOSE: V3 = [0.18, 0, 1.6];
export const CLONE_WIN: V3 = [3.1, 0, 3.38];
export const CLONE_LISTEN: V3 = [1.15, 0, 3.3];
export const CLONE_WIN_YAW = yawTo(CLONE_WIN, AT_WINDOW_OUT);

/** the clone's dead grin */
export const grin = (c: Pose, k = 1) => {
  c.face.mouth = "grin"; c.face.smile = k;
  c.face.browAngle = -0.4; c.face.browY = -0.3; c.face.eyeOpen = 0.88; c.face.pupilScale = 0.72; c.face.pupilY = -0.1; c.face.blink = 0;
};

import { cue, noise1 } from "../lib/time";
/** the living-room bulb across the whole film: dim → stutters on as it steps into the light → dies step by step → back on once he's locked out */
export const bulbAt = (t: number) => {
  const st = (a: number, d: number, on: number, off: number) => (t >= a && t < a + d ? (noise1(t * 26, Math.floor(a)) > 0 ? on : off) : null);
  const s2 = cue("s2_step"), o1 = cue("s3_off1"), o2 = cue("s3_off2"), o3 = cue("s3_off3"), back = cue("s6_slam") + 0.7;
  return (
    st(s2 + 0.25, 0.6, 0.55, 0.05) ?? st(o1, 0.3, 0.4, 0.0) ?? st(o2, 0.3, 0.2, 0.0) ?? st(o3, 0.35, 0.12, 0.0) ?? st(back, 0.5, 0.5, 0.0) ??
    (t < s2 + 0.25 ? 0.1 : t < o1 ? 0.5 : t < o2 ? 0.3 : t < o3 ? 0.13 : t < back ? 0.0 : 0.5)
  );
};
