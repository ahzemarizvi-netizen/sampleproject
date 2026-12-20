import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../lib/time";
import { drawHolo, drawPhone, drawSide, type HoloMode, type PhoneMode } from "./holoDraw";

const useCanvasTex = (w: number, h: number) => {
  const res = useMemo(() => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { c, g: c.getContext("2d")!, tex };
  }, [w, h]);
  useEffect(() => () => res.tex.dispose(), [res]);
  return res;
};

const addMat = (tex: THREE.Texture) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

/** Floating holographic displays above the desk. */
export const HoloPanels: React.FC<{ mode: HoloMode; t: number; lt: number; alpha: number; pos: V3 }> = ({ mode, t, lt, alpha, pos }) => {
  const main = useCanvasTex(1024, 576);
  const sideA = useCanvasTex(512, 640);
  const sideB = useCanvasTex(512, 640);
  const mats = useMemo(() => [addMat(main.tex), addMat(sideA.tex), addMat(sideB.tex)], [main, sideA, sideB]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  drawHolo(main.g, mode, t, lt); main.tex.needsUpdate = true;
  drawSide(sideA.g, t, 1, "#2ef2ff"); sideA.tex.needsUpdate = true;
  drawSide(sideB.g, t, 2, "#b26bff"); sideB.tex.needsUpdate = true;
  const flick = 0.9 + 0.1 * Math.sin(t * 37);
  mats.forEach((m, i) => { m.opacity = alpha * flick * (i ? 0.75 : 1); });
  const bob = Math.sin(t * 1.1) * 0.015;
  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]} visible={alpha > 0.01}>
      <mesh material={mats[0]}><planeGeometry args={[1.5, 0.84]} /></mesh>
      <mesh material={mats[1]} position={[-1.05, -0.05, 0.25]} rotation={[0, 0.55, 0]}><planeGeometry args={[0.5, 0.62]} /></mesh>
      <mesh material={mats[2]} position={[1.05, -0.05, 0.25]} rotation={[0, -0.55, 0]}><planeGeometry args={[0.5, 0.62]} /></mesh>
    </group>
  );
};

/** Expanding rings around Alex's head when he hears the future. */
export const EchoRings: React.FC<{ pos: V3; t: number; strength: number; color: string }> = ({ pos, t, strength, color }) => {
  const mats = useMemo(() => [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })), [color]);
  const geo = useMemo(() => new THREE.TorusGeometry(1, 0.012, 8, 96), []);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); geo.dispose(); }, [mats, geo]);
  return (
    <group position={pos} visible={strength > 0.01}>
      {mats.map((m, i) => {
        const ph = (t * 0.9 + i / 3) % 1;
        m.opacity = strength * (1 - ph) * 0.9;
        const s = 0.35 + ph * 0.9;
        return <mesh key={i} geometry={geo} material={m} scale={[s, s, s]} rotation={[Math.PI / 2 + 0.2 * Math.sin(i + t), 0, 0]} />;
      })}
    </group>
  );
};

/** Smartphone with a live canvas screen. */
export const Phone: React.FC<{ pos: V3; rot: V3; mode: PhoneMode; lt: number; buzz: number; val?: number; t: number }> = ({ pos, rot, mode, lt, buzz, val = 0, t }) => {
  const scr = useCanvasTex(360, 740);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false }), [scr]);
  useEffect(() => () => mat.dispose(), [mat]);
  drawPhone(scr.g, mode, t, lt, val); scr.tex.needsUpdate = true;
  const jitter = buzz * Math.sin(t * 90) * 0.004;
  return (
    <group position={[pos[0] + jitter, pos[1], pos[2]]} rotation={new THREE.Euler(rot[0], rot[1], rot[2], "YXZ")}>
      <mesh castShadow>
        <boxGeometry args={[0.08, 0.162, 0.009]} />
        <meshStandardMaterial color="#141218" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh material={mat} position={[0, 0, 0.0047]}>
        <planeGeometry args={[0.072, 0.15]} />
      </mesh>
      {mode !== "off" && mode !== "ghost" && mode !== "dead" && <pointLight position={[0, 0, 0.12]} color={mode === "warn" || mode === "countdown" ? "#b26bff" : "#9ad8ff"} intensity={0.1} distance={1.2} decay={2} />}
    </group>
  );
};

export const Mug: React.FC<{ pos: V3; rot: V3 }> = ({ pos, rot }) => (
  <group position={pos} rotation={rot} scale={1.6}>
    <mesh position={[0, 0.06, 0]} castShadow>
      <cylinderGeometry args={[0.045, 0.04, 0.12, 20]} />
      <meshStandardMaterial color="#3a1d6e" roughness={0.35} />
    </mesh>
    <mesh position={[0.055, 0.065, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <torusGeometry args={[0.028, 0.008, 8, 16]} />
      <meshStandardMaterial color="#3a1d6e" roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.06, 0]}>
      <cylinderGeometry args={[0.0455, 0.0455, 0.025, 20]} />
      <meshStandardMaterial color="#2ef2ff" emissive="#2ef2ff" emissiveIntensity={1.2} />
    </mesh>
  </group>
);
