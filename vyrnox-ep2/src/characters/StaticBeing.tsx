import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mulberry32, type V3 } from "../lib/time";

export type StaticPose = {
  visible: boolean;
  pos: V3;
  rotY: number;
  phase: number;
  gait: number;
  /** 0..1 arms raised forward (reaching / pressing on the glass) */
  reach: number;
  headYaw: number;
  headPitch: number;
  /** 0..1 eye glow */
  eyes: number;
  /** 0..1 extra glitching (slice shifts, scattered cubes) */
  glitch: number;
  /** 0..1 dissolves into drifting noise */
  dissolve: number;
};

export const staticPose = (p: Partial<StaticPose> = {}): StaticPose => ({
  visible: false, pos: [0, 0, 0], rotY: 0, phase: 0, gait: 0, reach: 0, headYaw: 0, headPitch: 0, eyes: 1, glitch: 0, dissolve: 0, ...p,
});

type Part = "legL" | "legR" | "torso" | "head" | "armL" | "armR";
const PARTS: { part: Part; n: number; pivot: V3; min: V3; max: V3 }[] = [
  { part: "legL", n: 48, pivot: [-0.2, 1.3, 0], min: [-0.12, -1.3, -0.12], max: [0.12, 0, 0.12] },
  { part: "legR", n: 48, pivot: [0.2, 1.3, 0], min: [-0.12, -1.3, -0.12], max: [0.12, 0, 0.12] },
  { part: "torso", n: 150, pivot: [0, 1.3, 0], min: [-0.38, 0, -0.18], max: [0.38, 1.08, 0.18] },
  { part: "head", n: 64, pivot: [0, 2.42, 0], min: [-0.24, 0, -0.22], max: [0.24, 0.5, 0.22] },
  { part: "armL", n: 44, pivot: [-0.48, 2.3, 0], min: [-0.08, -1.5, -0.08], max: [0.08, 0, 0.08] },
  { part: "armR", n: 44, pivot: [0.48, 2.3, 0], min: [-0.08, -1.5, -0.08], max: [0.08, 0, 0.08] },
];
const FLECKS = 150;

const hash = (a: number, b: number) => {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

/**
 * "The Static": a tall silhouette made of hundreds of jittering dark cubes with flickering white noise flecks
 * and two red eyes. Original design for VYRNØX.
 */
export const StaticBeing: React.FC<{ pose: StaticPose; t: number }> = ({ pose, t }) => {
  const res = useMemo(() => {
    const r = mulberry32(42);
    const cubes: { part: number; local: V3; size: number }[] = [];
    PARTS.forEach((p, pi) => {
      for (let i = 0; i < p.n; i++) {
        const tz = p.part === "torso" ? 1 - 0.25 * r() : 1;
        cubes.push({ part: pi, local: [(p.min[0] + r() * (p.max[0] - p.min[0])) * tz, p.min[1] + r() * (p.max[1] - p.min[1]), p.min[2] + r() * (p.max[2] - p.min[2])], size: 0.06 + r() * 0.11 });
      }
    });
    const flecks: { part: number; local: V3; size: number }[] = [];
    for (let i = 0; i < FLECKS; i++) {
      const pi = Math.floor(r() * PARTS.length);
      const p = PARTS[pi];
      // on the surface: push one axis to its extreme
      const l: V3 = [p.min[0] + r() * (p.max[0] - p.min[0]), p.min[1] + r() * (p.max[1] - p.min[1]), p.min[2] + r() * (p.max[2] - p.min[2])];
      const ax = Math.floor(r() * 3) === 1 ? 0 : 2;
      l[ax] = r() > 0.5 ? p.max[ax] + 0.02 : p.min[ax] - 0.02;
      flecks.push({ part: pi, local: l, size: 0.025 + r() * 0.05 });
    }
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const dark = new THREE.MeshStandardMaterial({ color: "#0c0b12", roughness: 0.55, metalness: 0.25, emissive: "#14121e", emissiveIntensity: 1 });
    const bright = new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
    const body = new THREE.InstancedMesh(geo, dark, cubes.length);
    const fleck = new THREE.InstancedMesh(geo, bright, flecks.length);
    body.castShadow = true;
    body.frustumCulled = false; fleck.frustumCulled = false;
    fleck.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(flecks.length * 3), 3);
    const eyeMat = new THREE.MeshBasicMaterial({ color: "#ff3048", toneMapped: false });
    return { cubes, flecks, geo, dark, bright, body, fleck, eyeMat };
  }, []);
  useEffect(() => () => { res.geo.dispose(); res.dark.dispose(); res.bright.dispose(); res.eyeMat.dispose(); res.body.dispose(); res.fleck.dispose(); }, [res]);

  const p = pose;
  const swing = Math.sin(p.phase) * (0.2 + 0.55 * p.gait);
  const angles: [number, number, number][] = [
    [swing, 0, 0], [-swing, 0, 0], [0.08 + p.gait * 0.1, 0, 0], [p.headPitch, p.headYaw, 0],
    [-swing * 0.8 - p.reach * 1.45, 0, -0.08 + p.reach * 0.12], [swing * 0.8 - p.reach * 1.45, 0, 0.08 - p.reach * 0.12],
  ];
  const rots = angles.map(([x, y, z]) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z, "YXZ")));
  const torsoRot = rots[2];
  const world = new THREE.Matrix4().makeRotationY(p.rotY).setPosition(p.pos[0], p.pos[1], p.pos[2]);
  const frame = Math.floor(t * 15);
  const v = new THREE.Vector3();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const sliceY = hash(frame, 7) * 2.8, sliceShift = (hash(frame, 9) - 0.5) * 0.6 * (0.3 + p.glitch);
  const place = (part: number, local: V3, size: number, i: number, salt: number) => {
    v.set(local[0], local[1], local[2]);
    // living noise: every cube shivers; a few jump out of place each frame
    v.x += (hash(i, frame * 3 + salt) - 0.5) * 0.03;
    v.y += (hash(i + 99, frame * 3 + salt) - 0.5) * 0.03;
    const jump = hash(i, frame + salt * 17) < 0.03 + p.glitch * 0.18;
    if (jump) v.x += (hash(i, frame + 5) - 0.5) * 0.5, v.z += (hash(i, frame + 6) - 0.5) * 0.4;
    v.applyMatrix4(rots[part]);
    const pv = PARTS[part].pivot;
    v.add(new THREE.Vector3(pv[0], pv[1], pv[2]));
    if (part === 3 || part >= 4) { v.sub(new THREE.Vector3(0, 1.3, 0)).applyMatrix4(torsoRot).add(new THREE.Vector3(0, 1.3, 0)); }
    if (Math.abs(v.y - sliceY) < 0.18) v.x += sliceShift;
    if (p.dissolve > 0) {
      const d = p.dissolve * (0.4 + hash(i, salt + 3) * 1.6);
      v.x += (hash(i, 11 + salt) - 0.5) * d * 2; v.y += d * (0.5 + hash(i, 12 + salt)); v.z += (hash(i, 13 + salt) - 0.5) * d * 2;
    }
    v.applyMatrix4(world);
    const s = size * (1 - p.dissolve) * (jump ? 0.6 : 1);
    q.setFromEuler(new THREE.Euler(hash(i, 1 + salt) * 3, p.rotY + hash(i, 2 + salt) * 0.4, 0));
    sc.set(s, s, s);
    m.compose(v, q, sc);
    return m;
  };
  res.cubes.forEach((c, i) => res.body.setMatrixAt(i, place(c.part, c.local, c.size, i, 0)));
  const col = new THREE.Color();
  res.flecks.forEach((f, i) => {
    const on = hash(i, frame + 500) > 0.45;
    res.fleck.setMatrixAt(i, place(f.part, f.local, on ? f.size : 0.0001, i + 1000, 1));
    const k = 0.5 + hash(i, frame + 77) * 1.6;
    col.setRGB(k, k, k * 1.12);
    if (hash(i, frame + 31) > 0.93) col.setRGB(1.6, 0.25, 0.35);
    res.fleck.setColorAt(i, col);
  });
  res.body.instanceMatrix.needsUpdate = true;
  res.fleck.instanceMatrix.needsUpdate = true;
  if (res.fleck.instanceColor) res.fleck.instanceColor.needsUpdate = true;

  // eyes ride on the head
  const eye = (sx: number) => {
    const e = new THREE.Vector3(sx * 0.1, 0.3, 0.235).applyMatrix4(rots[3]).add(new THREE.Vector3(0, 2.42, 0));
    e.sub(new THREE.Vector3(0, 1.3, 0)).applyMatrix4(torsoRot).add(new THREE.Vector3(0, 1.3, 0)).applyMatrix4(world);
    return e;
  };
  const flick = 0.75 + 0.25 * (hash(frame, 3) > 0.15 ? 1 : 0);
  res.eyeMat.color.setRGB(2.2 * p.eyes * flick, 0.25 * p.eyes, 0.35 * p.eyes);
  const [eL, eR] = [eye(-1), eye(1)];
  const headRot = new THREE.Euler(p.headPitch, p.rotY + p.headYaw, 0, "YXZ");
  return (
    <group visible={p.visible}>
      <primitive object={res.body} />
      <primitive object={res.fleck} />
      {[eL, eR].map((e, i) => (
        <mesh key={i} material={res.eyeMat} position={e} rotation={headRot} scale={[0.1 * (1 - p.dissolve), 0.045, 0.02]} visible={p.eyes > 0.02}>
          <boxGeometry />
        </mesh>
      ))}
    </group>
  );
};
