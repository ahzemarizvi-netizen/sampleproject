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

/** Order in which the city's blocks come back on when the power returns (column index → threshold). */
const WAKE_ORDER = [3, 7, 1, 8, 5, 0, 9, 4, 6, 2];
const COLS = WAKE_ORDER.length;

const WindowCity: React.FC<{ t: number; dim: number; crack: number; wake: number }> = ({ t, dim, crack, wake }) => {
  const W = R.window;
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: city(), toneMapped: false, fog: false }), []);
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#6a7aa8", transparent: true, opacity: 0.14, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false }), []);
  const cr = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 768; c.height = 512;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    return { c, tex, m };
  }, []);
  // one black mask per block of the skyline: the city is dimmed column by column, so it can wake up block by block
  const masks = useMemo(() => WAKE_ORDER.map(() => new THREE.MeshBasicMaterial({ color: "#000", transparent: true, depthWrite: false, toneMapped: false, fog: false })), []);
  useEffect(() => () => { mat.dispose(); glass.dispose(); cr.tex.dispose(); cr.m.dispose(); masks.forEach((m) => m.dispose()); }, [mat, glass, cr, masks]);
  mat.color.setScalar(1);
  const frame = Math.floor(t * 20);
  masks.forEach((m, i) => {
    let k = Math.min(1, Math.max(0, (wake - (WAKE_ORDER[i] / COLS) * 0.8) / 0.2));
    if (k > 0 && k < 1) k *= Math.sin(frame * 12.9898 + i * 78.233) > -0.2 ? 1 : 0.25; // a flicker as each block comes on
    const d = dim + (1 - dim) * k;
    m.opacity = 1 - (0.06 + 0.94 * d);
  });
  if (crack > 0) drawCrack(cr.c.getContext("2d")!, crack);
  cr.tex.needsUpdate = crack > 0;
  const cz = (W.z0 + W.z1) / 2, cy = (W.y0 + W.y1) / 2;
  return (
    <group>
      <mesh material={mat} position={[-7, 1.7, cz]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12, 6]} />
      </mesh>
      {masks.map((m, i) => (
        <mesh key={i} material={m} position={[-6.97, 1.7, cz + (i - (COLS - 1) / 2) * (12 / COLS)]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[12 / COLS + 0.01, 6]} />
        </mesh>
      ))}
      <mesh material={glass} position={[-R.x - 0.05, cy, cz]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[W.z1 - W.z0, W.y1 - W.y0]} />
      </mesh>
      <mesh material={cr.m} position={[-R.x - 0.03, cy, cz]} rotation={[0, Math.PI / 2, 0]} visible={crack > 0}>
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

/** Spider-web crack, revealed progressively (0..1). Deterministic: same pattern every frame. */
const drawCrack = (g: CanvasRenderingContext2D, k: number) => {
  g.clearRect(0, 0, 768, 512);
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const cx = 300, cy = 220;
  g.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2 + r() * 0.3;
    let x = cx, y = cy, a = a0;
    const len = 60 + r() * 380;
    const steps = 9;
    for (let s = 0; s < steps; s++) {
      if (s / steps > k * 1.15) break;
      a += (r() - 0.5) * 0.5;
      const nx = x + Math.cos(a) * (len / steps), ny = y + Math.sin(a) * (len / steps);
      g.strokeStyle = `rgba(235,245,255,${0.85 - s * 0.06})`; g.lineWidth = 3.2 - s * 0.25;
      g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
      x = nx; y = ny;
    }
  }
  for (let ring = 1; ring <= 4; ring++) {
    if (ring / 4 > k * 1.2) break;
    g.strokeStyle = `rgba(220,235,255,${0.55 - ring * 0.08})`; g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; const rr = ring * 34 * (0.8 + 0.4 * Math.sin(i * 3.1 + ring)); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.stroke();
  }
  g.fillStyle = `rgba(255,255,255,${0.5 * k})`; g.beginPath(); g.arc(cx, cy, 10, 0, Math.PI * 2); g.fill();
};

const Door: React.FC<{ open: number; hall: number }> = ({ open, hall }) => {
  const D = R.door;
  const w = D.z1 - D.z0;
  return (
    <group>
      {/* panel slides into the wall (+z) */}
      <Box s={[0.08, D.h, w]} p={[R.x + 0.1, D.h / 2, D.z0 + w / 2 + open * (w + 0.05)]} color="#24212e" metal={0.5} rough={0.35} />
      <Box s={[0.03, D.h - 0.3, 0.03]} p={[R.x - 0.0, D.h / 2, D.z0 + w / 2 + open * (w + 0.05) - w / 2 + 0.12]} color="#111" emissive={hall > 0.5 ? "#2ef2ff" : "#b26bff"} ei={2.5} cast={false} />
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

export const Bedroom: React.FC<{ t: number; neon: number; window: number; doorOpen: number; hall: number; chairRot: number; crack: number; wake: number }> = ({ t, neon, window, doorOpen, hall, chairRot, crack, wake }) => (
  <group>
    <Walls />
    <FloorCeil />
    <WindowCity t={t} dim={window} crack={crack} wake={wake} />
    <Door open={doorOpen} hall={hall} />
    <Furniture neon={neon} chairRot={chairRot} />
  </group>
);
