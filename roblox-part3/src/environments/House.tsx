import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { alexPhoto, doorWood, rug, roof, siding, wallpaper, woodFloor } from "../lib/textures";
import type { V3 } from "../lib/time";
import { L } from "./layout";
import { Box, Slab, useTexMat } from "./Surfaces";

const T = 0.2; // wall thickness

export type HouseState = {
  doorAngle: number; // radians, + opens inward
  doorRattle: number; // small offset jitter during knocks
  screenTex: THREE.Texture;
  screenGlow: number;
  clockMinute: number; // minutes past 11pm (60 = midnight)
  bedDoorAngle: number; // radians, + opens away from the living room
  bedDoorRattle: number;
  camTex: THREE.Texture;
  camGlow: number;
};

const Walls: React.FC = () => {
  const { frontZ: F, sideX: S, backZ: K, ceiling: C, partitionZ: P, hallX: H, door: D, window: W } = L;
  const wp = wallpaper;
  return (
    <group>
      {/* front wall with door + window openings */}
      <Slab min={[-S, 0, F - T]} max={[D.hingeX, C, F]} inside={wp} outside={siding} inFace="-z" />
      <Slab min={[D.hingeX + D.width, 0, F - T]} max={[W.x0, C, F]} inside={wp} outside={siding} inFace="-z" />
      <Slab min={[W.x1, 0, F - T]} max={[S, C, F]} inside={wp} outside={siding} inFace="-z" />
      <Slab min={[W.x0, 0, F - T]} max={[W.x1, W.y0, F]} inside={wp} outside={siding} inFace="-z" />
      <Slab min={[W.x0, W.y1, F - T]} max={[W.x1, C, F]} inside={wp} outside={siding} inFace="-z" />
      <Slab min={[D.hingeX, D.height, F - T]} max={[D.hingeX + D.width, C, F]} inside={wp} outside={siding} inFace="-z" />
      {/* side + back walls */}
      <Slab min={[-S - T, 0, K]} max={[-S, C, F]} inside={wp} outside={siding} inFace="+x" />
      <Slab min={[S, 0, K]} max={[S + T, C, F]} inside={wp} outside={siding} inFace="-x" />
      <Slab min={[-S, 0, K - T]} max={[S, C, K]} inside={wp} outside={siding} inFace="+z" />
      {/* partition between living room and hallway */}
      <Slab min={[-S, 0, P - T]} max={[-H, C, P]} inside={wp} inFace="both" />
      <Slab min={[H, 0, P - T]} max={[S, C, P]} inside={wp} inFace="both" />
      <Slab min={[-H, 2.7, P - T]} max={[H, C, P]} inside={wp} inFace="both" />
      {/* Part 2: the opening is narrowed to a bedroom door */}
      <Slab min={[-H, 0, P - T]} max={[L.bedDoor.hingeX, 2.7, P]} inside={wp} inFace="both" />
      <Slab min={[L.bedDoor.hingeX + L.bedDoor.width, 0, P - T]} max={[H, 2.7, P]} inside={wp} inFace="both" />
      <Slab min={[L.bedDoor.hingeX, L.bedDoor.height, P - T]} max={[L.bedDoor.hingeX + L.bedDoor.width, 2.7, P]} inside={wp} inFace="both" />
      {/* hallway walls */}
      <Slab min={[-H - T, 0, K]} max={[-H, C, P]} inside={wp} inFace="+x" />
      <Slab min={[H, 0, K]} max={[H + T, C, P]} inside={wp} inFace="-x" />
    </group>
  );
};

const FloorCeiling: React.FC = () => {
  const floor = useTexMat(woodFloor, 12, 16, 2.4, { roughness: 0.7 });
  const ceil = useTexMat(null, 1, 1, 1, { color: "#1d1b18", roughness: 0.95 });
  const rugMat = useMemo(() => new THREE.MeshStandardMaterial({ map: rug(), roughness: 0.95 }), []);
  const runner = useMemo(() => new THREE.MeshStandardMaterial({ map: rug(), roughness: 0.95, color: "#b08080" }), []);
  useEffect(() => () => { rugMat.dispose(); runner.dispose(); }, [rugMat, runner]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={floor} receiveShadow>
        <planeGeometry args={[12, 16]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, L.ceiling, -4]} material={ceil}>
        <planeGeometry args={[12, 16]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0.6, 0.012, 0.8]} material={rugMat} receiveShadow>
        <planeGeometry args={[3.2, 4.6]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -7.5]} material={runner} receiveShadow>
        <planeGeometry args={[1.3, 8.4]} />
      </mesh>
    </group>
  );
};

const Door: React.FC<{ angle: number; rattle: number }> = ({ angle, rattle }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: doorWood(), roughness: 0.75 }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  const { hingeX, width, height } = L.door;
  return (
    <group position={[hingeX, 0, L.frontZ - 0.1 + rattle * 0.012]} rotation={[0, angle + rattle * 0.006, 0]}>
      <mesh material={mat} position={[width / 2, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.04, height - 0.02, 0.09]} />
      </mesh>
      <Box s={[0.05, 0.05, 0.22]} p={[width - 0.17, 1.12, 0]} color="#b8963f" metal={0.9} rough={0.35} />
      <Box s={[0.1, 0.16, 0.02]} p={[width - 0.17, 1.12, 0.05]} color="#8a6d2a" metal={0.9} rough={0.4} />
      <Box s={[0.1, 0.16, 0.02]} p={[width - 0.17, 1.12, -0.05]} color="#8a6d2a" metal={0.9} rough={0.4} />
    </group>
  );
};

/** Part 2: the bedroom door (hinged on its left, opening away from the living room). */
const BedDoor: React.FC<{ angle: number; rattle: number }> = ({ angle, rattle }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: doorWood(), roughness: 0.78, color: "#c9b8a8" }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  const { hingeX, width, height } = L.bedDoor;
  const z = L.partitionZ - 0.1;
  return (
    <group>
      <group position={[hingeX, 0, z + rattle * 0.01]} rotation={[0, angle + rattle * 0.008, 0]}>
        <mesh material={mat} position={[width / 2, height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[width - 0.03, height - 0.02, 0.06]} />
        </mesh>
        <Box s={[0.04, 0.04, 0.16]} p={[width - 0.12, 1.05, 0]} color="#b8963f" metal={0.9} rough={0.35} />
      </group>
      <Box s={[0.08, height + 0.08, 0.26]} p={[hingeX - 0.04, (height + 0.08) / 2, z]} color="#24160f" />
      <Box s={[0.08, height + 0.08, 0.26]} p={[hingeX + width + 0.04, (height + 0.08) / 2, z]} color="#24160f" />
      <Box s={[width + 0.16, 0.08, 0.26]} p={[hingeX + width / 2, height + 0.04, z]} color="#24160f" />
      {/* the dark room behind it: a black box so the gap reads as pitch dark */}
      <Box s={[width + 0.4, height + 0.2, 0.05]} p={[hingeX + width / 2, height / 2, z - 1.6]} color="#020203" rough={1} cast={false} />
    </group>
  );
};

/** Part 2: front-door camera panel by the door. */
const DoorCamPanel: React.FC<{ tex: THREE.Texture; glow: number }> = ({ tex, glow }) => {
  const scr = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  useEffect(() => () => scr.dispose(), [scr]);
  scr.color.setScalar(0.15 + 0.85 * glow);
  const [x, y, z] = L.doorCam;
  return (
    <group position={[x, y, z]}>
      <Box s={[0.52, 0.4, 0.05]} p={[0, 0, 0]} color="#16181c" rough={0.4} />
      <mesh position={[0, 0.01, -0.027]} rotation={[0, Math.PI, 0]} material={scr}>
        <planeGeometry args={[0.44, 0.3]} />
      </mesh>
      <Box s={[0.06, 0.03, 0.02]} p={[0, -0.17, -0.03]} color={glow > 0.5 ? "#3bd16f" : "#1a3a22"} cast={false} />
    </group>
  );
};

const DoorFrame: React.FC = () => {
  const { hingeX: x, width: w, height: h } = L.door;
  const z = L.frontZ - 0.1;
  return (
    <group>
      <Box s={[0.12, h + 0.12, 0.3]} p={[x - 0.06, (h + 0.12) / 2, z]} color="#24160f" />
      <Box s={[0.12, h + 0.12, 0.3]} p={[x + w + 0.06, (h + 0.12) / 2, z]} color="#24160f" />
      <Box s={[w + 0.24, 0.12, 0.3]} p={[x + w / 2, h + 0.06, z]} color="#24160f" />
    </group>
  );
};

const Window: React.FC = () => {
  const { x0, x1, y0, y1 } = L.window;
  const z = L.frontZ - 0.1;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#8fa3b0", transparent: true, opacity: 0.12, roughness: 0.08, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }),
    [],
  );
  useEffect(() => () => glass.dispose(), [glass]);
  return (
    <group>
      <mesh position={[cx, cy, z]} material={glass}>
        <planeGeometry args={[x1 - x0, y1 - y0]} />
      </mesh>
      <Box s={[x1 - x0 + 0.16, 0.1, 0.34]} p={[cx, y0 - 0.02, z]} color="#2a1d14" />
      <Box s={[x1 - x0 + 0.16, 0.1, 0.26]} p={[cx, y1 + 0.02, z]} color="#2a1d14" />
      <Box s={[0.08, y1 - y0, 0.26]} p={[x0 - 0.02, cy, z]} color="#2a1d14" />
      <Box s={[0.08, y1 - y0, 0.26]} p={[x1 + 0.02, cy, z]} color="#2a1d14" />
      <Box s={[0.05, y1 - y0, 0.08]} p={[cx, cy, z]} color="#2a1d14" />
      <Box s={[x1 - x0, 0.05, 0.08]} p={[cx, cy, z]} color="#2a1d14" />
      {/* torn curtain */}
      <Box s={[0.42, 1.9, 0.04]} p={[x0 + 0.05, 1.9, z - 0.2]} color="#3d1d1d" rough={1} r={[0, 0, 0.03]} />
      <Box s={[0.3, 1.5, 0.04]} p={[x1 - 0.05, 2.1, z - 0.2]} color="#3d1d1d" rough={1} r={[0, 0, -0.05]} />
      <Box s={[x1 - x0 + 0.6, 0.05, 0.05]} p={[cx, 2.82, z - 0.22]} color="#5a4a3a" metal={0.6} />
    </group>
  );
};

const Clock: React.FC<{ minute: number }> = ({ minute }) => {
  const m = (minute % 60) / 60;
  const hr = (11 + minute / 60) / 12;
  return (
    <group position={L.clock} rotation={[0, Math.PI, 0]}>
      <mesh>
        <cylinderGeometry args={[0.26, 0.26, 0.06, 28]} />
        <meshStandardMaterial color="#2b1c12" roughness={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.035]}>
        <circleGeometry args={[0.22, 28]} />
        <meshStandardMaterial color="#d8ceb4" roughness={0.8} />
      </mesh>
      <group position={[0, 0, 0.045]} rotation={[0, 0, -hr * Math.PI * 2]}>
        <Box s={[0.025, 0.12, 0.01]} p={[0, 0.06, 0]} color="#111" cast={false} />
      </group>
      <group position={[0, 0, 0.05]} rotation={[0, 0, -m * Math.PI * 2]}>
        <Box s={[0.016, 0.18, 0.01]} p={[0, 0.09, 0]} color="#111" cast={false} />
      </group>
    </group>
  );
};

const Monitor: React.FC<{ tex: THREE.Texture; glow: number }> = ({ tex, glow }) => {
  const [mx, my, mz] = L.monitor.pos;
  const scr = useMemo(() => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), [tex]);
  useEffect(() => () => scr.dispose(), [scr]);
  scr.color.setScalar(0.25 + 0.75 * glow);
  return (
    <group>
      {/* desk */}
      <Box s={[1.9, 0.07, 0.8]} p={[mx, 0.8, mz + 0.12]} color="#3b2618" rough={0.6} />
      {[-0.85, 0.85].map((dx) => [-0.22, 0.46].map((dz) => <Box key={`${dx}${dz}`} s={[0.07, 0.8, 0.07]} p={[mx + dx, 0.4, mz + dz]} color="#2a1a10" />))}
      <Box s={[0.55, 0.5, 0.7]} p={[mx + 0.62, 0.42, mz + 0.12]} color="#2f1f14" />
      {/* monitor */}
      <Box s={[L.monitor.w + 0.08, L.monitor.h + 0.08, 0.06]} p={[mx, my, mz]} color="#111214" rough={0.4} />
      <mesh position={[mx, my, mz + 0.032]} material={scr}>
        <planeGeometry args={[L.monitor.w, L.monitor.h]} />
      </mesh>
      <Box s={[0.08, 0.2, 0.06]} p={[mx, 0.93, mz - 0.02]} color="#111214" />
      <Box s={[0.34, 0.03, 0.2]} p={[mx, 0.85, mz]} color="#111214" />
      {/* keyboard, mouse, mug, chair */}
      <Box s={[0.6, 0.03, 0.2]} p={[mx - 0.05, 0.85, mz + 0.4]} color="#1b1c20" />
      <Box s={[0.07, 0.03, 0.11]} p={[mx + 0.42, 0.85, mz + 0.42]} color="#1b1c20" />
      <Box s={[0.1, 0.12, 0.1]} p={[mx - 0.7, 0.9, mz + 0.3]} color="#6d2a24" />
      <Box s={[0.6, 0.08, 0.56]} p={[mx + 0.1, 0.5, mz + 0.95]} color="#1c1c22" />
      <Box s={[0.6, 0.7, 0.08]} p={[mx + 0.1, 0.9, mz + 1.24]} color="#1c1c22" r={[-0.08, 0, 0]} />
      <Box s={[0.06, 0.46, 0.06]} p={[mx + 0.1, 0.24, mz + 0.95]} color="#333" metal={0.7} />
      {/* cable */}
      <Box s={[0.02, 0.02, 0.5]} p={[mx + 0.3, 0.81, mz - 0.1]} color="#090909" cast={false} />
    </group>
  );
};

const Furniture: React.FC = () => (
  <group>
    {/* sagging couch facing the TV wall */}
    <group position={[3.6, 0, -1.6]}>
      <Box s={[2.6, 0.45, 1.0]} p={[0, 0.3, 0]} color="#3a2f2a" rough={1} />
      <Box s={[2.6, 0.9, 0.25]} p={[0, 0.75, -0.4]} color="#342a25" rough={1} r={[-0.1, 0, 0]} />
      <Box s={[0.25, 0.65, 1.0]} p={[-1.2, 0.55, 0]} color="#2e2521" rough={1} />
      <Box s={[0.25, 0.65, 1.0]} p={[1.2, 0.55, 0]} color="#2e2521" rough={1} />
      <Box s={[1.1, 0.14, 0.85]} p={[-0.6, 0.58, 0.05]} color="#40342e" rough={1} r={[0, 0.06, 0.05]} />
      <Box s={[0.5, 0.42, 0.14]} p={[0.8, 0.82, -0.2]} color="#5b2c22" rough={1} r={[0.2, 0.3, 0.2]} />
    </group>
    {/* coffee table with old TV remote and pizza box */}
    <Box s={[1.4, 0.08, 0.7]} p={[3.4, 0.45, 0.2]} color="#3b2618" rough={0.6} />
    {[-0.6, 0.6].map((dx) => [-0.28, 0.28].map((dz) => <Box key={`${dx}${dz}`} s={[0.06, 0.42, 0.06]} p={[3.4 + dx, 0.21, 0.2 + dz]} color="#2a1a10" />))}
    <Box s={[0.5, 0.05, 0.5]} p={[3.2, 0.515, 0.25]} color="#a08860" r={[0, 0.4, 0]} />
    {/* bookshelf on the left wall */}
    <group position={[-5.7, 0, 2.2]}>
      <Box s={[0.4, 2.4, 1.6]} p={[0, 1.2, 0]} color="#2a1a10" />
      {[0.35, 0.95, 1.55, 2.1].map((y, i) => (
        <group key={y}>
          <Box s={[0.36, 0.04, 1.5]} p={[0.05, y, 0]} color="#3b2618" />
          {Array.from({ length: 7 }).map((_, k) => (
            <Box key={k} s={[0.26, 0.34 + ((k * 7 + i) % 3) * 0.06, 0.13]} p={[0.08, y + 0.2, -0.6 + k * 0.19 + (k > 4 && i === 2 ? 0.05 : 0)]} r={[k === 6 && i === 1 ? 0.35 : 0, 0, 0]} color={["#4a2420", "#20304a", "#2f3a22", "#5a4a2a", "#3a2240"][(k + i) % 5]} rough={0.9} />
          ))}
        </group>
      ))}
    </group>
    {/* old armchair turned towards the window */}
    <group position={[1.6, 0, 2.3]} rotation={[0, 2.6, 0]}>
      <Box s={[0.9, 0.42, 0.85]} p={[0, 0.3, 0]} color="#4a2a22" rough={1} />
      <Box s={[0.9, 0.8, 0.2]} p={[0, 0.8, -0.35]} color="#42241d" rough={1} />
    </group>
    {/* side table + broken lamp */}
    <Box s={[0.5, 0.65, 0.5]} p={[-4.9, 0.33, -0.6]} color="#2a1a10" />
    <Box s={[0.08, 0.5, 0.08]} p={[-4.9, 0.9, -0.6]} color="#7a6a4a" metal={0.6} />
    <Box s={[0.4, 0.3, 0.4]} p={[-4.8, 1.2, -0.6]} color="#b8a580" rough={1} r={[0, 0, 0.5]} />
    {/* boxes & debris */}
    <Box s={[0.6, 0.5, 0.6]} p={[5.2, 0.25, 3.1]} color="#6a5232" rough={1} r={[0, 0.3, 0]} />
    <Box s={[0.45, 0.4, 0.45]} p={[5.25, 0.7, 3.05]} color="#5f4a2d" rough={1} r={[0, -0.2, 0]} />
    <Box s={[1.2, 0.05, 0.15]} p={[-2.2, 0.03, 2.6]} color="#3a2a1a" r={[0, 0.7, 0]} />
    {/* ceiling light fixture */}
    <Box s={[0.02, 0.32, 0.02]} p={[L.bulb[0], L.ceiling - 0.16, L.bulb[2]]} color="#111" cast={false} />
    <Box s={[0.1, 0.12, 0.1]} p={[L.bulb[0], L.bulb[1], L.bulb[2]]} color="#fff3d0" emissive="#ffd890" ei={2.2} cast={false} />
    <Box s={[0.02, 0.32, 0.02]} p={[L.hallBulb[0], L.ceiling - 0.16, L.hallBulb[2]]} color="#111" cast={false} />
    <Box s={[0.1, 0.12, 0.1]} p={[L.hallBulb[0], L.hallBulb[1], L.hallBulb[2]]} color="#fff3d0" emissive="#ffc880" ei={1.4} cast={false} />
  </group>
);

/** Hallway gallery: every frame shows Alex. */
export const PHOTO_SPOTS: { p: V3; ry: number; v: number; s: number }[] = [
  ...[-4.4, -6.1, -7.8, -9.5].flatMap((z, i) => [
    { p: [-L.hallX + 0.03, 1.75 + (i % 2) * 0.12, z] as V3, ry: Math.PI / 2, v: i * 2, s: 1 },
    { p: [L.hallX - 0.03, 1.7 - (i % 2) * 0.1, z - 0.6] as V3, ry: -Math.PI / 2, v: i * 2 + 1, s: 0.85 },
  ]),
  { p: [-L.hallX + 0.03, 0.95, -5.3], ry: Math.PI / 2, v: 4, s: 0.6 },
  { p: [L.hallX - 0.03, 2.55, -8.2], ry: -Math.PI / 2, v: 3, s: 0.55 },
  { p: [0, 1.8, L.backZ + 0.03], ry: 0, v: 0, s: 1.7 },
  { p: [-0.75, 2.6, L.backZ + 0.03], ry: 0, v: 5, s: 0.6 },
  { p: [0.8, 0.95, L.backZ + 0.03], ry: 0.06, v: 1, s: 0.6 },
  // living-room wall near the hallway entrance
  { p: [-2.1, 1.8, L.partitionZ + 0.03], ry: 0, v: 2, s: 0.7 },
  { p: [2.3, 1.9, L.partitionZ + 0.03], ry: -0.05, v: 5, s: 0.75 },
];

const Photos: React.FC = () => {
  const mats = useMemo(() => Array.from({ length: 6 }, (_, v) => new THREE.MeshStandardMaterial({ map: alexPhoto(v), roughness: 0.55 })), []);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  return (
    <group>
      {PHOTO_SPOTS.map((ph, i) => (
        <group key={i} position={ph.p} rotation={[0, ph.ry, (i % 3 - 1) * 0.04]}>
          <mesh material={mats[ph.v]} position={[0, 0, 0.015]} castShadow>
            <boxGeometry args={[0.56 * ph.s, 0.7 * ph.s, 0.03]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Exterior: React.FC = () => {
  const { sideX: S, frontZ: F, backZ: K, ceiling: C } = L;
  const roofMat = useTexMat(roof, 7.4, 17.4, 1.6, { roughness: 0.9 });
  const gable = useTexMat(siding, 13, 3, 2.6, { side: THREE.DoubleSide });
  const gableGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-S - 0.2, 0); s.lineTo(S + 0.2, 0); s.lineTo(0, 2.6); s.closePath();
    const g = new THREE.ShapeGeometry(s);
    const uv = g.attributes.uv; // ShapeGeometry uv = xy; normalise
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 13 + 0.5, uv.getY(i) / 3);
    return g;
  }, [S]);
  useEffect(() => () => gableGeo.dispose(), [gableGeo]);
  const pitch = Math.atan2(2.6, S + 0.6);
  const slope = Math.hypot(2.6, S + 0.6);
  return (
    <group>
      {/* roof */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={roofMat} position={[(s * (S + 0.6)) / 2, C + 1.3 + 0.08, (F + K) / 2]} rotation={[0, 0, -s * pitch]} castShadow receiveShadow>
          <boxGeometry args={[slope + 0.1, 0.16, F - K + 1.4]} />
        </mesh>
      ))}
      <mesh geometry={gableGeo} material={gable} position={[0, C, F + 0.01]} castShadow />
      <mesh geometry={gableGeo} material={gable} position={[0, C, K - T - 0.01]} castShadow />
      {/* attic window (dark) */}
      <Box s={[0.7, 0.7, 0.06]} p={[0, C + 1.0, F + 0.04]} color="#0b0d10" rough={0.2} />
      <Box s={[0.8, 0.08, 0.1]} p={[0, C + 1.0, F + 0.06]} color="#2a1d14" />
      {/* porch */}
      <Box s={[5.4, 0.3, 2.2]} p={[0, 0.15, F + 1.1]} color="#3a2c22" rough={0.9} />
      <Box s={[2.2, 0.15, 0.5]} p={[0, 0.075, F + 2.45]} color="#33261d" />
      {[-2.5, 2.5].map((x) => <Box key={x} s={[0.16, 2.8, 0.16]} p={[x, 1.7, F + 2.05]} color="#2a2018" />)}
      <Box s={[5.8, 0.14, 2.6]} p={[0, 3.15, F + 1.2]} color="#1f1a18" r={[0.08, 0, 0]} />
      {/* broken porch railing */}
      {[-2.3, -1.9, -1.5, 1.5, 1.9, 2.3].map((x, i) => <Box key={x} s={[0.06, 0.7, 0.06]} p={[x, 0.65, F + 2.1]} color="#2a2018" r={[0, 0, i === 1 ? 0.4 : 0]} />)}
      <Box s={[1.4, 0.08, 0.08]} p={[-1.9, 1.0, F + 2.1]} color="#2a2018" />
      <Box s={[1.4, 0.08, 0.08]} p={[1.9, 0.98, F + 2.1]} color="#2a2018" r={[0, 0, -0.08]} />
      {/* boarded side window */}
      <Box s={[1.4, 1.2, 0.05]} p={[-3.5, 1.7, F + 0.03]} color="#090a0c" rough={0.3} />
      <Box s={[1.7, 0.18, 0.06]} p={[-3.5, 1.9, F + 0.08]} color="#4a3a2a" r={[0, 0, 0.25]} />
      <Box s={[1.7, 0.18, 0.06]} p={[-3.5, 1.5, F + 0.09]} color="#45362a" r={[0, 0, -0.2]} />
      {/* chimney */}
      <Box s={[0.9, 2.6, 0.9]} p={[-3.4, C + 2.4, -6]} color="#3a2622" />
    </group>
  );
};

export const House: React.FC<{ s: HouseState }> = ({ s }) => (
  <group>
    <Walls />
    <FloorCeiling />
    <DoorFrame />
    <Door angle={s.doorAngle} rattle={s.doorRattle} />
    <BedDoor angle={s.bedDoorAngle} rattle={s.bedDoorRattle} />
    <DoorCamPanel tex={s.camTex} glow={s.camGlow} />
    <Window />
    <Clock minute={s.clockMinute} />
    <Monitor tex={s.screenTex} glow={s.screenGlow} />
    <Furniture />
    <Photos />
    <Exterior />
  </group>
);
