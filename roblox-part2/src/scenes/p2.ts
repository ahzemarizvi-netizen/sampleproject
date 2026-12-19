import { L } from "../environments/layout";
import type { V3 } from "../lib/time";
import type { Pose } from "../characters/Blocky";

/** Part 2 staging helpers. */
export const head = (a: Pose, dy = 0): V3 => [a.pos[0] + Math.sin(a.rotY) * 0.04, 2.0 + dy, a.pos[2] + Math.cos(a.rotY) * 0.04];
/** camera position orbiting a point: yaw (0 = +z), distance, height offset */
export const around = (p: V3, yaw: number, dist: number, dy = 0): V3 => [p[0] + Math.sin(yaw) * dist, p[1] + dy, p[2] + Math.cos(yaw) * dist];

export const CLONE_INSIDE: V3 = [-1.3, 0, 0.3]; // where Part 1 left the clone
export const STOP: V3 = [0, 0, 1.7]; // where Part 1 left Alex
export const AT_PANEL: V3 = [L.doorCam[0], 0, L.doorCam[2] - 0.78];
export const AT_DESK: V3 = [L.monitor.pos[0] + 0.05, 0, L.monitor.pos[2] + 1.05];
export const AT_DOOR: V3 = [0.05, 0, L.frontZ - 1.1];
export const BED_DOOR: V3 = [L.bedDoor.hingeX + L.bedDoor.width / 2, 1.2, L.partitionZ - 0.1];

/** terrified face preset */
export const scared = (a: Pose, k = 1) => {
  a.face.eyeOpen = 1 + 0.3 * k;
  a.face.pupilScale = 1 - 0.3 * k;
  a.face.browY = 0.85 * k;
  a.face.browAngle = 0.7 * k;
  a.face.mouth = k > 0.5 ? "o" : "worried";
  a.face.mouthOpen = 0.45 * k;
};
