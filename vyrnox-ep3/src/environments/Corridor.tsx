import * as THREE from "three";
import { R } from "./layout";
import { Box, Slab } from "./Surfaces";
import { techWall } from "../lib/neonTextures";
import { useTexMat } from "./Surfaces";

/** The upstairs hallway outside Alex's door: runs along +z, with a hiding alcove on the +x side. */
export const C = {
  x0: R.x + 0.2, x1: R.x + 2.6, z0: -0.6, z1: 13.6, h: R.h,
  alcove: { z0: 8.55, z1: 9.75, x1: R.x + 3.5 },
  lights: [1.2, 4.8, 8.4, 12.0],
  doors: [5.6, 11.0],
};
export const CORRIDOR_MID_X = (C.x0 + C.x1) / 2;

/** red emergency glow → warm house light as the power comes back */
const lampColor = (power: number) => "#" + new THREE.Color("#ff2a3c").lerp(new THREE.Color("#ffd2a0"), power).getHexString();

export const Corridor: React.FC<{ red: number[]; power?: number }> = ({ red, power = 0 }) => {
  const D = R.door;
  const A = C.alcove;
  const L = C.z1 - C.z0;
  const floor = useTexMat(null, 1, 1, 1, { color: "#16141c", roughness: 0.35, metalness: 0.3 });
  const ceil = useTexMat(null, 1, 1, 1, { color: "#0b0a0f", roughness: 0.9 });
  void techWall;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(C.x0 + A.x1) / 2, 0.002, (C.z0 + C.z1) / 2]} material={floor} receiveShadow>
        <planeGeometry args={[A.x1 - C.x0, L]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[(C.x0 + A.x1) / 2, C.h, (C.z0 + C.z1) / 2]} material={ceil}>
        <planeGeometry args={[A.x1 - C.x0, L]} />
      </mesh>
      {/* west wall (the bedroom side) with Alex's door opening */}
      <Slab min={[C.x0 - 0.1, 0, C.z0]} max={[C.x0, C.h, D.z0]} inside={techWall} inFace="+x" scale={2.4} />
      <Slab min={[C.x0 - 0.1, 0, D.z1]} max={[C.x0, C.h, C.z1]} inside={techWall} inFace="+x" scale={2.4} />
      <Slab min={[C.x0 - 0.1, D.h, D.z0]} max={[C.x0, C.h, D.z1]} inside={techWall} inFace="+x" scale={2.4} />
      {/* east wall with the alcove */}
      <Slab min={[C.x1, 0, C.z0]} max={[C.x1 + 0.1, C.h, A.z0]} inside={techWall} inFace="-x" scale={2.4} />
      <Slab min={[C.x1, 0, A.z1]} max={[C.x1 + 0.1, C.h, C.z1]} inside={techWall} inFace="-x" scale={2.4} />
      <Slab min={[C.x1, 2.3, A.z0]} max={[C.x1 + 0.1, C.h, A.z1]} inside={techWall} inFace="-x" scale={2.4} />
      <Slab min={[C.x1, 0, A.z0 - 0.1]} max={[A.x1, 2.3, A.z0]} inside={techWall} inFace="+z" scale={2.4} />
      <Slab min={[C.x1, 0, A.z1]} max={[A.x1, 2.3, A.z1 + 0.1]} inside={techWall} inFace="-z" scale={2.4} />
      <Slab min={[A.x1, 0, A.z0]} max={[A.x1 + 0.1, 2.3, A.z1]} inside={techWall} inFace="-x" scale={2.4} />
      <Box s={[A.x1 - C.x1, 0.05, A.z1 - A.z0]} p={[(C.x1 + A.x1) / 2, 2.3, (A.z0 + A.z1) / 2]} color="#0b0a0f" />
      {/* end walls; the far one has a tall moonlit window */}
      <Slab min={[C.x0, 0, C.z0 - 0.1]} max={[C.x1, C.h, C.z0]} inside={techWall} inFace="+z" scale={2.4} />
      <Slab min={[C.x0, 0, C.z1]} max={[C.x1, C.h, C.z1 + 0.1]} inside={techWall} inFace="-z" scale={2.4} />
      <Box s={[1.1, 2.0, 0.02]} p={[CORRIDOR_MID_X, 1.4, C.z1 - 0.02]} color="#000" emissive="#5a78c8" ei={0.9} cast={false} />
      <Box s={[0.05, 2.0, 0.05]} p={[CORRIDOR_MID_X, 1.4, C.z1 - 0.05]} color="#0b0a0f" />
      {/* closed doors on the west wall */}
      {C.doors.map((z) => (
        <group key={z}>
          <Box s={[0.06, 2.3, 1.1]} p={[C.x0 + 0.03, 1.15, z]} color="#1e1b26" metal={0.4} rough={0.4} />
          <Box s={[0.02, 0.06, 0.06]} p={[C.x0 + 0.07, 1.3, z - 0.42]} color="#111" emissive="#ff2a3c" ei={2} cast={false} />
        </group>
      ))}
      {/* skirting strips + emergency lights */}
      <Box s={[0.02, 0.03, L]} p={[C.x0 + 0.01, 0.06, (C.z0 + C.z1) / 2]} color="#111" emissive="#3a1020" ei={1} cast={false} />
      <Box s={[0.02, 0.03, L]} p={[C.x1 - 0.01, 0.06, (C.z0 + C.z1) / 2]} color="#111" emissive="#3a1020" ei={1} cast={false} />
      {C.lights.map((z, i) => (
        <Box key={z} s={[0.5, 0.05, 0.16]} p={[CORRIDOR_MID_X, C.h - 0.03, z]} color="#200" emissive={lampColor(power)} ei={(0.3 + 3.5 * (red[i] ?? 0)) * (1 - power) + 2.6 * power} cast={false} />
      ))}
    </group>
  );
};
