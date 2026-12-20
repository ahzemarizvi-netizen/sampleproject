import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { clamp, lerp, mulberry32, noise1, ramp, smooth, type V3 } from "../lib/time";
import type { ShatterFx } from "../scenes/types";
import { L } from "./layout";

/**
 * Part 4: a character breaking up into cubes. The cubes are a voxel copy of the Blocky rig's own
 * proportions and colours (the rig itself is untouched), so swapping the rig for the voxels on a
 * flash frame reads as the body coming apart.
 *  - burst:  the reset — cubes blow out, fall and settle on the pad, then wink out
 *  - static: the duplicate being removed — grey/white/magenta flicker, a short collapse, gone
 *  - rise:   leaving the server — cubes lift away one by one, glowing cyan
 */
const CELL = 0.2;
type Part = { s: V3; p: V3; color: string };
const PARTS: Part[] = [
  ...[-0.2, 0.2].flatMap((x) => [
    { s: [0.4, 0.12, 0.5] as V3, p: [x, 0.11, 0.05] as V3, color: "#f3f3f0" }, // shoe
    { s: [0.38, 0.62, 0.38] as V3, p: [x, 0.5, 0] as V3, color: "#2b3040" }, // leg
  ]),
  { s: [0.82, 0.82, 0.42], p: [0, 1.23, 0], color: "#26262c" }, // hoodie
  ...[-0.6, 0.6].flatMap((x) => [
    { s: [0.37, 0.58, 0.4] as V3, p: [x, 1.31, 0] as V3, color: "#26262c" }, // sleeve
    { s: [0.32, 0.17, 0.34] as V3, p: [x, 0.92, 0] as V3, color: "#e8b98d" }, // hand
  ]),
  { s: [0.64, 0.6, 0.6], p: [0, 2.0, 0], color: "#e8b98d" }, // head
  { s: [0.7, 0.17, 0.66], p: [0, 2.38, -0.01], color: "#5b3519" }, // hair
];
type Cell = { p: V3; c: THREE.Color };
const CELLS: Cell[] = PARTS.flatMap((part) => {
  const n = part.s.map((v) => Math.max(1, Math.round(v / CELL)));
  const out: Cell[] = [];
  for (let i = 0; i < n[0]; i++)
    for (let j = 0; j < n[1]; j++)
      for (let k = 0; k < n[2]; k++)
        out.push({
          p: [part.p[0] - part.s[0] / 2 + ((i + 0.5) * part.s[0]) / n[0], part.p[1] - part.s[1] / 2 + ((j + 0.5) * part.s[1]) / n[1], part.p[2] - part.s[2] / 2 + ((k + 0.5) * part.s[2]) / n[2]],
          c: new THREE.Color(part.color),
        });
  return out;
});

const G = 9.8;
const padTop = (x: number, z: number) => (Math.abs(x - L.spawn[0]) < 1.1 && Math.abs(z - L.spawn[2]) < 1.1 ? 0.12 : 0);
const CYAN = new THREE.Color("#7ff6ff");
const MAG = new THREE.Color("#ff3ad8");

export const Shatter: React.FC<{ fx: ShatterFx | null }> = ({ fx }) => {
  const res = useMemo(() => {
    const geo = new THREE.BoxGeometry(CELL * 0.94, CELL * 0.94, CELL * 0.94);
    const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75, emissive: "#5ad1ff", emissiveIntensity: 0 });
    const mesh = new THREE.InstancedMesh(geo, mat, CELLS.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    CELLS.forEach((c, i) => mesh.setColorAt(i, c.c));
    return { geo, mat, mesh, dummy: new THREE.Object3D(), col: new THREE.Color() };
  }, []);
  useEffect(() => () => { res.mesh.dispose(); res.geo.dispose(); res.mat.dispose(); }, [res]);

  const { mesh, dummy, col, mat } = res;
  mesh.visible = !!fx;
  if (!fx) return <primitive object={mesh} />;
  const { age, origin, rotY, mode, seed } = fx;
  const cs = Math.cos(rotY), sn = Math.sin(rotY);
  const frame = Math.floor(age * 30);
  CELLS.forEach((cell, i) => {
    const r = mulberry32(seed * 7919 + i * 31 + 1);
    const rr = () => r();
    // local → world
    const lx = cell.p[0], ly = cell.p[1], lz = cell.p[2];
    const x0 = origin[0] + lx * cs + lz * sn, y0 = origin[1] + ly, z0 = origin[2] - lx * sn + lz * cs;
    let x = x0, y = y0, z = z0, s = 1, rx = 0, ry = 0, rz = 0;
    col.copy(cell.c);
    if (mode === "rise") {
      const d = rr() * 1.1 + (1 - ly / 2.5) * 0.25;
      const tt = Math.max(0, age - d);
      const ph = rr() * 6.28;
      y = y0 + 0.35 * tt + (0.8 + rr() * 0.8) * tt * tt;
      x = x0 + Math.sin(ph + tt * 2.2) * 0.3 * tt;
      z = z0 + Math.cos(ph + tt * 2.2) * 0.3 * tt;
      rx = tt * (rr() * 4 - 2); ry = tt * (rr() * 4 - 2);
      s = 1 - smooth(ramp(tt, 0.5, 1.7 + rr() * 0.4));
      col.lerp(CYAN, smooth(ramp(tt, 0.0, 0.45)) * 0.7 + 0.1 * smooth(ramp(age, 0, 0.3)));
    } else {
      const statik = mode === "static";
      // outward from the body axis, a little up; static collapses rather than explodes
      const ang = Math.atan2(lx + (rr() - 0.5) * 0.4, lz + (rr() - 0.5) * 0.4);
      const sp = statik ? 0.35 + rr() * 1.1 : 1.0 + rr() * 2.3;
      const vx = Math.sin(ang + rotY) * sp, vz = Math.cos(ang + rotY) * sp;
      const vy = statik ? rr() * 1.2 : 0.8 + rr() * 2.6 + ly * 0.4;
      const fl = padTop(x0, z0) + CELL * 0.47;
      const th = (vy + Math.sqrt(vy * vy + 2 * G * Math.max(0, y0 - fl))) / G;
      const ta = Math.min(age, th);
      x = x0 + vx * ta; z = z0 + vz * ta;
      y = Math.max(fl, y0 + vy * ta - 0.5 * G * ta * ta);
      if (age > th) { // a short slide after landing
        const k = 0.14 * (1 - Math.exp(-(age - th) / 0.14));
        x += vx * k; z += vz * k;
      }
      const spin = Math.min(age, th + 0.12);
      rx = spin * (rr() * 14 - 7); ry = spin * (rr() * 10 - 5); rz = spin * (rr() * 14 - 7);
      if (statik) {
        const n = mulberry32(seed + i * 97 + frame * 13)();
        const g = 0.25 + n * 0.75;
        col.setRGB(g, g, g);
        if (n > 0.86) col.copy(MAG);
        else if (n < 0.1) col.copy(CYAN);
        x += (mulberry32(frame * 3 + i)() - 0.5) * 0.06;
        const gone = 0.5 + rr() * 1.3;
        s = age > gone ? 0 : n > 0.93 && age > 0.25 ? 0 : 1;
      } else {
        const f0 = 1.6 + rr() * 1.0;
        s = 1 - smooth(ramp(age, f0, f0 + 0.4));
      }
    }
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry + rotY, rz);
    dummy.scale.setScalar(clamp(s, 0, 1));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, col);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  // glow: a cyan flash as the body breaks, a cyan burn while it rises, a white-noise buzz for static
  mat.emissive.set(mode === "static" ? "#ffffff" : "#5ad1ff");
  mat.emissiveIntensity =
    mode === "rise" ? lerp(0.1, 0.4, smooth(ramp(age, 0, 0.6))) : mode === "static" ? 0.25 + 0.25 * Math.abs(noise1(age * 40, seed)) : 1.6 * (1 - smooth(ramp(age, 0, 0.6)));
  return <primitive object={mesh} />;
};
