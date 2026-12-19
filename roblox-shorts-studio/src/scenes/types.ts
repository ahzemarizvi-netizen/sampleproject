import type { Pose } from "../characters/Blocky";
import { FACE_DEFAULT, type Face } from "../characters/face";
import type { V3 } from "../lib/time";

export type ScreenMode = "off" | "boot" | "list" | "dup" | "warn" | "joined";

export type World = {
  cam: { pos: V3; look: V3; fov: number; roll: number };
  /** tone-mapping exposure for this shot (dark shots get lifted) */
  exposure: number;
  alex: Pose;
  clone: Pose;
  doorAngle: number;
  doorRattle: number;
  screen: { mode: ScreenMode; t: number; glow: number };
  lights: { bulb: number; hall: number; monitor: number; lamp: number; alarm: number; moon: number; spawn: number; porch: number; doorKey: number; cloneFill: number };
  clockMinute: number;
  fog: number;
  chat: { show: number; typing: boolean; text: string };
  tags: { alex: number; clone: number };
};

export const pose = (p: Partial<Pose> = {}, face: Partial<Face> = {}): Pose => ({
  visible: true, pos: [0, 0, 0], rotY: 0, phase: 0, gait: 0, headYaw: 0, headPitch: 0, headRoll: 0, lean: 0,
  armL: [0, 0], armR: [0, 0], breath: 0, ...p, face: { ...FACE_DEFAULT, ...face },
});

export const baseWorld = (t: number): World => ({
  cam: { pos: [0, 2, 10], look: [0, 1.5, 0], fov: 38, roll: 0 },
  exposure: 1.45,
  alex: pose({ breath: t * 2.4 }),
  clone: pose({ visible: false, breath: t * 1.6 + 1 }, { eerie: 1 }),
  doorAngle: 0,
  doorRattle: 0,
  screen: { mode: "list", t: 0, glow: 0.8 },
  lights: { bulb: 1, hall: 0.8, monitor: 0.6, lamp: 0, alarm: 0, moon: 1, spawn: 0, porch: 0.6, doorKey: 0, cloneFill: 0 },
  clockMinute: 59,
  fog: 0.045,
  chat: { show: 0, typing: false, text: "" },
  tags: { alex: 0, clone: 0 },
});

/** helper: pick the active shot from a list of [start, fn] */
export const shots = <T,>(t: number, list: [number, (t: number, lt: number) => T][]): T => {
  let i = 0;
  while (i < list.length - 1 && t >= list[i + 1][0]) i++;
  return list[i][1](t, t - list[i][0]);
};
