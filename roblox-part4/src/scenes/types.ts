import type { Pose } from "../characters/Blocky";
import { FACE_DEFAULT, type Face } from "../characters/face";
import type { V3 } from "../lib/time";

export type ScreenMode = "off" | "boot" | "list" | "dup" | "warn" | "joined" | "chat" | "msg" | "sender" | "flicker";

export type World = {
  cam: { pos: V3; look: V3; fov: number; roll: number };
  /** tone-mapping exposure for this shot (dark shots get lifted) */
  exposure: number;
  alex: Pose;
  clone: Pose;
  doorAngle: number;
  doorRattle: number;
  screen: { mode: ScreenMode; t: number; glow: number };
  lights: { bulb: number; hall: number; monitor: number; lamp: number; alarm: number; moon: number; spawn: number; porch: number; doorKey: number; cloneFill: number; bedFill: number };
  clockMinute: number;
  fog: number;
  chat: { show: number; typing: boolean; text: string };
  tags: { alex: number; clone: number };
  /** Part 2 */
  bedDoorAngle: number;
  bedDoorRattle: number;
  panel: { on: number };
  /** 0/1: show the front-door CCTV feed full screen */
  cctv: number;
  /** 0..1: "controls locked" input HUD */
  input: number;
  /** 0..1: faint eyes in the dark doorway */
  darkEyes: number;
  /** Part 3: what the name tag over Alex's head says */
  tagText: string;
  /** Part 4: what the name tag over the other one says */
  cloneTag: string;
  /** Part 4: voxel break-ups (reset, static, leaving the server) */
  shatter: { a: ShatterFx | null; b: ShatterFx | null };
  /** Part 4: 0..1 pale eyes in the dark front window (epilogue) */
  winEyes: number;
};

export type ShatterFx = { age: number; origin: V3; rotY: number; mode: "burst" | "static" | "rise"; seed: number };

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
  screen: { mode: "chat", t: 0, glow: 1 },
  lights: { bulb: 0.55, hall: 0, monitor: 0.9, lamp: 0.9, alarm: 0, moon: 1, spawn: 0, porch: 0.5, doorKey: 0.35, cloneFill: 0, bedFill: 1 },
  clockMinute: 64,
  fog: 0.045,
  chat: { show: 0, typing: false, text: "" },
  tags: { alex: 0, clone: 0 },
  bedDoorAngle: 0,
  bedDoorRattle: 0,
  panel: { on: 0 },
  cctv: 0,
  input: 0,
  darkEyes: 0,
  tagText: "Alex",
  cloneTag: "Alex",
  shatter: { a: null, b: null },
  winEyes: 0,
});

/** helper: pick the active shot from a list of [start, fn] */
export const shots = <T,>(t: number, list: [number, (t: number, lt: number) => T][]): T => {
  let i = 0;
  while (i < list.length - 1 && t >= list[i + 1][0]) i++;
  return list[i][1](t, t - list[i][0]);
};
