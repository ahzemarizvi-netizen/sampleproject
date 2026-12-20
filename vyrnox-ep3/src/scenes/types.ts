import type { Pose } from "../characters/Blocky";
import { FACE_DEFAULT, type Face } from "../characters/face";
import type { HoloMode, PhoneMode } from "../components/holoDraw";
import type { V3 } from "../lib/time";
import type { StaticPose } from "../characters/StaticBeing";

export type World = {
  cam: { pos: V3; look: V3; fov: number; roll: number };
  exposure: number;
  alex: Pose;
  future: Pose;
  mom: Pose;
  stat: StaticPose;
  /** clock that drives the Static's shiver: stops when it freezes */
  statClock: number;
  chairRot: number;
  doorOpen: number;
  neon: number;
  window: number;
  crack: number;
  /** 0..1: the city's lights coming back on, block by block */
  cityWake: number;
  holo: { mode: HoloMode; lt: number; alpha: number };
  echo: { strength: number; color: string };
  phone: { pos: V3; rot: V3; mode: PhoneMode; lt: number; buzz: number; val?: number };
  mug: { pos: V3; rot: V3 };
  lights: { key: number; red: number; futureGlow: number; corridor: number[]; staticGlow: number; power: number; burst: number };
};

export const pose = (p: Partial<Pose> = {}, face: Partial<Face> = {}): Pose => ({
  visible: true, pos: [0, 0, 0], rotY: 0, phase: 0, gait: 0, headYaw: 0, headPitch: 0, headRoll: 0, lean: 0,
  armL: [0, 0], armR: [0, 0], breath: 0, sit: 0, ...p, face: { ...FACE_DEFAULT, ...face },
});

export const shots = <T,>(t: number, list: [number, (t: number, lt: number) => T][]): T => {
  let i = 0;
  while (i < list.length - 1 && t >= list[i + 1][0]) i++;
  return list[i][1](t, t - list[i][0]);
};
