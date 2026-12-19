import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { blanket, city, floorTiles, poster, techWall } from "../lib/neonTextures";
import type { V3 } from "../lib/time";
import { R } from "./layout";
import { Box, Slab, useTexMat } from "./Surfaces";

export const PURPLE = "#b26bff";
export const CYAN = "#2ef2ff";

/** Emissive neon tube; `on` 0..1 */
export const Neon: React.FC<{ s: V3; p: V3; color: string; on: number; r?: V3 }> = ({ s, p, color, on, r = [0, 0, 0] }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#111", emissive: color, roughness: 0.4 }), [color]);
  useEffect(() => () => mat.dispose(), [mat]);
  mat.emissiveIntensity = 0.05 + on * 3.2;
  return (
    <mesh material={mat} position={p} scale={s} rotation={r}>
      <boxGeometry />
    </mesh>
  );
};

const Walls: React.FC = () => {
  const { x: X, z: Z, h: H, door: D, window: W } = R;
  return (
    <group>
      <Slab min={[-X, 0, -Z - 0.2]} max={[X, H, -Z]} inside={techWall} inFace="+z" scale={2.4} />
      <Slab min={[-X, 0, Z]} max={[X, H, Z + 0.2]} inside={techWall} inFace="-z" scale={2.4} />
      {/* left wall with the window */}
      <Slab min={[-X - 0.2, 0, -Z]} max={[-X, H, W.z0]} inside={techWall} inFace="+x" scale={2.4} />
      <Slab min={[-X - 0.2, 0, W.z1]} max={[-X, H, Z]} inside={techWall} inFace="+x" scale={2.4} />
      <Slab min={[-X - 0.2, 0, W.z0]} max={[-X, W.y0, W.z1]} inside={techWall} inFace="+x" scale={2.4} />
      <Slab min={[-X - 0.2, W.y1, W.z0]} max={[-X, H, W.z1]} inside={techWall} inFace="+x" scale={2.4} />
      {/* right wall with the sliding door */}
      <Slab min={[X, 0, -Z]} max={[X + 0.2, H, D.z0]} inside={techWall} inFace="-x" scale={2.4} />
      <Slab min={[X, 0, D.z1]} max={[X + 0.2, H, Z]} inside={techWall} inFace="-x" scale={2.4} />
      <Slab min={[X, D.h, D.z0]} max={[X + 0.2, H, D.z1]} inside={techWall} inFace="-x" scale={2.4} />
    </group>
  );
};

const FloorCeil: React.FC = () => {
  const floor = useTexMat(floorTiles, 8, 8, 2, { roughness: 0.32, metalness: 0.35 });
  const ceil = useTexMat(null, 1, 1, 1, { color: "#0c0b10", roughness: 0.9 });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow>
        <planeGeometry args={[8, 8]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, R.h, 0]} material={ceil}>
        <planeGeometry args={[8, 8]} />
      </mesh>
    </group>
  );
};

const WindowCity: React.FC<{ t: number; dim: number }> = ({ t, dim }) => {
  const W = R.window;
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: city(), toneMapped: false, fog: false }), []);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#6a7aa8", transparent: true, opacity: 0.14, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), []);
  useEffect(() => () => { mat.dispose(); glass.dispose(); }, [mat, glass]);
  mat.color.setScalar(0.35 + 0.65 * dim);
  const cz = (W.z0 + W.z1) / 2, cy = (W.y0 + W.y1) / 2;
  return (
    <group>
      <mesh material={mat} position={[-7, 1.7, cz]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12, 6]} />
      </mesh>
      <mesh material={glass} position={[-R.x - 0.05, cy, cz]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[W.z1 - W.z0, W.y1 - W.y0]} />
      </mesh>
      {/* sliding-window frame and a drifting hover-car light */}
      <Box s={[0.12, 0.08, W.z1 - W.z0 + 0.1]} p={[-R.x + 0.02, W.y0, cz]} color="#1a1824" />
      <Box s={[0.12, 0.08, W.z1 - W.z0 + 0.1]} p={[-R.x + 0.02, W.y1, cz]} color="#1a1824" />
      <Box s={[0.12, W.y1 - W.y0, 0.06]} p={[-R.x + 0.02, cy, cz]} color="#1a1824" />
      <Box s={[0.05, 0.04, 0.6]} p={[-6.8, 2.4 + Math.sin(t * 0.3) * 0.2, ((t * 1.3) % 14) - 7]} color="#fff" emissive="#ff3dd9" ei={4} cast={false} />
    </group>
  );
};

const Door: React.FC<{ open: number; hall: number }> = ({ open, hall }) => {
  const D = R.door;
  const w = D.z1 - D.z0;
  return (
    <group>
      {/* panel slides into the wall (+z) */}
      <Box s={[0.08, D.h, w]} p={[R.x + 0.1, D.h / 2, D.z0 + w / 2 + open * (w + 0.05)]} color="#24212e" metal={0.5} rough={0.35} />
      <Box s={[0.03, D.h - 0.3, 0.03]} p={[R.x - 0.0, D.h / 2, D.z0 + w / 2 + open * (w + 0.05) - w / 2 + 0.12]} color="#111" emissive={hall > 0.5 ? "#2ef2ff" : "#b26bff"} ei={2.5} cast={false} />
      {/* hallway beyond */}
      <Box s={[0.1, R.h, 3.4]} p={[R.x + 2.4, R.h / 2, (D.z0 + D.z1) / 2]} color="#3a3242" />
      <Box s={[2.4, 0.05, 3.4]} p={[R.x + 1.2, 0, (D.z0 + D.z1) / 2]} color="#2a2430" />
      <Box s={[2.4, 0.05, 3.4]} p={[R.x + 1.2, R.h, (D.z0 + D.z1) / 2]} color="#2a2430" />
      <Box s={[2.4, R.h, 0.1]} p={[R.x + 1.2, R.h / 2, D.z0 - 1.0]} color="#3a3242" />
      <Box s={[2.4, R.h, 0.1]} p={[R.x + 1.2, R.h / 2, D.z1 + 1.0]} color="#3a3242" />
      <Box s={[0.6, 0.04, 0.6]} p={[R.x + 1.2, R.h - 0.03, (D.z0 + D.z1) / 2]} color="#fff" emissive="#ffd7a8" ei={1 + 3 * hall} cast={false} />
    </group>
  );
};

const Furniture: React.FC<{ neon: number; chairRot: number }> = ({ neon, chairRot }) => {
  const bl = useMemo(() => new THREE.MeshStandardMaterial({ map: blanket(), roughness: 0.95 }), []);
  const posters = useMemo(() => [poster("a", "VYRNØX", "#2b0a4a", "#0a3a4a"), poster("b", "+10s", "#0a2a3a", "#3a0a3a")].map((m) => new THREE.MeshStandardMaterial({ map: m, roughness: 0.6, emissive: "#ffffff", emissiveMap: m, emissiveIntensity: 0.15 })), []);
  useEffect(() => () => { bl.dispose(); posters.forEach((p) => p.dispose()); }, [bl, posters]);
  posters.forEach((p) => (p.emissiveIntensity = 0.05 + 0.2 * neon));
  const [bx, , bz] = R.bed;
  const [dx, , dz] = R.desk;
  const [cx, , cz] = R.chair;
  return (
    <group>
      {/* bed with cyan underglow */}
      <Box s={[1.8, 0.3, 2.6]} p={[bx, 0.25, bz]} color="#1b1824" rough={0.6} />
      <mesh material={bl} position={[bx, 0.48, bz + 0.25]} castShadow receiveShadow>
        <boxGeometry args={[1.84, 0.18, 2.1]} />
      </mesh>
      <Box s={[0.8, 0.14, 0.45]} p={[bx - 0.4, 0.62, bz - 1.0]} color="#d8d4e8" rough={0.9} r={[0.15, 0, 0]} />
      <Box s={[0.8, 0.14, 0.45]} p={[bx + 0.45, 0.62, bz - 1.0]} color="#cfc8e2" rough={0.9} r={[0.2, 0.1, 0]} />
      <Box s={[1.9, 1.1, 0.1]} p={[bx, 0.55, -R.z + 0.06]} color="#1d1a28" />
      <Neon s={[1.7, 0.03, 0.03]} p={[bx, 0.08, bz + 1.3]} color={CYAN} on={neon} />
      <Neon s={[0.03, 0.03, 2.5]} p={[bx + 0.9, 0.08, bz]} color={CYAN} on={neon} />
      {/* desk */}
      <Box s={[2.6, 0.07, 0.9]} p={[dx, R.deskTop - 0.035, dz]} color="#1c1a26" rough={0.35} metal={0.3} />
      <Box s={[0.08, R.deskTop, 0.8]} p={[dx - 1.2, R.deskTop / 2, dz]} color="#16141e" />
      <Box s={[0.08, R.deskTop, 0.8]} p={[dx + 1.2, R.deskTop / 2, dz]} color="#16141e" />
      <Neon s={[2.6, 0.02, 0.02]} p={[dx, R.deskTop - 0.07, dz + 0.45]} color={CYAN} on={neon} />
      {/* keyboard with RGB, speakers, LED cube, headphones stand */}
      <Box s={[0.7, 0.03, 0.22]} p={[dx, R.deskTop + 0.015, dz + 0.15]} color="#0d0c12" />
      <Neon s={[0.66, 0.006, 0.18]} p={[dx, R.deskTop + 0.033, dz + 0.15]} color={PURPLE} on={neon * 0.4} />
      <Box s={[0.18, 0.32, 0.18]} p={[dx - 1.0, R.deskTop + 0.16, dz - 0.15]} color="#121018" />
      <Box s={[0.18, 0.32, 0.18]} p={[dx + 1.0, R.deskTop + 0.16, dz - 0.15]} color="#121018" />
      <Neon s={[0.12, 0.12, 0.12]} p={[dx + 0.75, R.deskTop + 0.06, dz - 0.2]} color={PURPLE} on={neon} r={[0, 0.6, 0]} />
      {/* gaming chair (rotates) */}
      <group position={[cx, 0, cz]} rotation={[0, chairRot, 0]}>
        <Box s={[0.08, 0.42, 0.08]} p={[0, 0.21, 0]} color="#222" metal={0.8} rough={0.3} />
        <Box s={[0.7, 0.05, 0.05]} p={[0, 0.04, 0]} color="#222" metal={0.8} />
        <Box s={[0.05, 0.05, 0.7]} p={[0, 0.04, 0]} color="#222" metal={0.8} />
        <Box s={[0.66, 0.12, 0.62]} p={[0, 0.48, 0]} color="#191622" rough={0.7} />
        <Box s={[0.66, 1.0, 0.12]} p={[0, 1.0, -0.33]} color="#191622" rough={0.7} r={[-0.1, 0, 0]} />
        <Neon s={[0.04, 0.9, 0.02]} p={[-0.26, 1.0, -0.26]} color={PURPLE} on={neon} r={[-0.1, 0, 0]} />
        <Neon s={[0.04, 0.9, 0.02]} p={[0.26, 1.0, -0.26]} color={PURPLE} on={neon} r={[-0.1, 0, 0]} />
      </group>
      {/* shelves + posters on the right wall */}
      {[1.2, 1.75, 2.3].map((y, i) => (
        <group key={y}>
          <Box s={[0.3, 0.04, 1.4]} p={[R.x - 0.16, y, -2.2]} color="#1c1a26" />
          <Neon s={[0.02, 0.015, 1.38]} p={[R.x - 0.31, y - 0.03, -2.2]} color={i === 1 ? CYAN : PURPLE} on={neon} />
          <Box s={[0.14, 0.24, 0.14]} p={[R.x - 0.16, y + 0.14, -2.6 + i * 0.3]} color={["#3a2a5a", "#1e4a5a", "#5a2a4a"][i]} />
          <Box s={[0.1, 0.16, 0.1]} p={[R.x - 0.16, y + 0.1, -1.8 - i * 0.1]} color="#d0d0d8" />
        </group>
      ))}
      <mesh material={posters[0]} position={[-R.x + 0.02, 1.8, -2.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.8, 1.2]} />
      </mesh>
      <mesh material={posters[1]} position={[-0.6, 1.9, -R.z + 0.02]}>
        <planeGeometry args={[0.6, 0.9]} />
      </mesh>
      {/* rug ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.012, 0.3]} receiveShadow>
        <circleGeometry args={[1.6, 48]} />
        <meshStandardMaterial color="#18142a" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.014, 0.3]}>
        <ringGeometry args={[1.5, 1.56, 64]} />
        <meshStandardMaterial color="#111" emissive={CYAN} emissiveIntensity={0.1 + neon * 1.6} />
      </mesh>
      {/* ceiling neon frame */}
      <Neon s={[7.8, 0.04, 0.04]} p={[0, R.h - 0.06, -R.z + 0.06]} color={PURPLE} on={neon} />
      <Neon s={[7.8, 0.04, 0.04]} p={[0, R.h - 0.06, R.z - 0.06]} color={PURPLE} on={neon} />
      <Neon s={[0.04, 0.04, 7.8]} p={[-R.x + 0.06, R.h - 0.06, 0]} color={PURPLE} on={neon} />
      <Neon s={[0.04, 0.04, 7.8]} p={[R.x - 0.06, R.h - 0.06, 0]} color={PURPLE} on={neon} />
      <Neon s={[0.03, 2.3, 0.03]} p={[R.x - 0.05, 1.17, R.door.z0 - 0.08]} color={CYAN} on={neon} />
    </group>
  );
};

export const Bedroom: React.FC<{ t: number; neon: number; window: number; doorOpen: number; hall: number; chairRot: number }> = ({ t, neon, window, doorOpen, hall, chairRot }) => (
  <group>
    <Walls />
    <FloorCeil />
    <WindowCity t={t} dim={window} />
    <Door open={doorOpen} hall={hall} />
    <Furniture neon={neon} chairRot={chairRot} />
  </group>
);
