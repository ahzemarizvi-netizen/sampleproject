import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ground, gravel, radial } from "../lib/textures";
import { mulberry32, type V3 } from "../lib/time";
import { L } from "./layout";
import { Box, useTexMat } from "./Surfaces";

const DeadTree: React.FC<{ p: V3; s: number; seed: number }> = ({ p, s, seed }) => {
  const r = mulberry32(seed);
  const branches = Array.from({ length: 6 }, (_, i) => ({ y: 2 + i * 0.55 + r() * 0.3, a: r() * Math.PI * 2, tilt: 0.6 + r() * 0.5, len: 1.0 + r() * 1.3 }));
  return (
    <group position={p} scale={s} rotation={[0, r() * 6, (r() - 0.5) * 0.1]}>
      <Box s={[0.45, 4.8, 0.45]} p={[0, 2.4, 0]} color="#1e1814" rough={1} />
      {branches.map((b, i) => (
        <group key={i} position={[0, b.y, 0]} rotation={[0, b.a, b.tilt]}>
          <Box s={[0.16, b.len, 0.16]} p={[0, b.len / 2, 0]} color="#1e1814" rough={1} />
          <group position={[0, b.len, 0]} rotation={[0, 0, -0.7]}>
            <Box s={[0.08, b.len * 0.5, 0.08]} p={[0, b.len * 0.25, 0]} color="#1e1814" rough={1} />
          </group>
        </group>
      ))}
    </group>
  );
};

const Lamppost: React.FC<{ on: number }> = ({ on }) => {
  const [x, , z] = L.lamppost;
  return (
    <group position={[x, 0, z]}>
      <Box s={[0.14, 4.2, 0.14]} p={[0, 2.1, 0]} color="#17181a" metal={0.6} rough={0.5} />
      <Box s={[0.9, 0.08, 0.08]} p={[-0.4, 4.15, 0]} color="#17181a" metal={0.6} />
      <Box s={[0.36, 0.18, 0.36]} p={[-0.8, 4.05, 0]} color="#17181a" metal={0.6} />
      <Box s={[0.24, 0.06, 0.24]} p={[-0.8, 3.95, 0]} color="#fff2c8" emissive="#ffe2a0" ei={0.2 + on * 3.5} cast={false} />
    </group>
  );
};

const Sky: React.FC = () => {
  const stars = useMemo(() => {
    const r = mulberry32(7);
    const pos = new Float32Array(900 * 3);
    for (let i = 0; i < 900; i++) {
      const th = r() * Math.PI * 2, ph = 0.08 + r() * 1.2;
      pos.set([Math.cos(th) * Math.cos(ph) * 180, Math.sin(ph) * 180, Math.sin(th) * Math.cos(ph) * 180], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const starMat = useMemo(() => new THREE.PointsMaterial({ color: "#c8d6ff", size: 0.55, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.8 }), []);
  const moonMat = useMemo(() => new THREE.SpriteMaterial({ map: radial("moon", "rgba(235,240,255,1)", "rgba(235,240,255,0)"), fog: false, depthWrite: false }), []);
  const haloMat = useMemo(() => new THREE.SpriteMaterial({ map: radial("halo", "rgba(120,150,220,0.35)"), fog: false, depthWrite: false, blending: THREE.AdditiveBlending }), []);
  useEffect(() => () => { stars.dispose(); starMat.dispose(); moonMat.dispose(); haloMat.dispose(); }, [stars, starMat, moonMat, haloMat]);
  return (
    <group>
      <points geometry={stars} material={starMat} />
      <sprite material={haloMat} position={[-60, 70, -110]} scale={[90, 90, 1]} />
      <sprite material={moonMat} position={[-60, 70, -110]} scale={[14, 14, 1]} />
    </group>
  );
};

export const Yard: React.FC<{ lamp: number; spawnGlow: number }> = ({ lamp, spawnGlow }) => {
  const grass = useTexMat(ground, 220, 220, 6, { roughness: 1 });
  const path = useTexMat(gravel, 1.6, 22, 1.2, { roughness: 1 });
  const padMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2d33", emissive: "#5ad1ff", emissiveIntensity: 0, roughness: 0.4 }), []);
  useEffect(() => () => padMat.dispose(), [padMat]);
  padMat.emissiveIntensity = 0.05 + spawnGlow * 1.6;
  const trees: { p: V3; s: number }[] = [
    { p: [-10, 0, 9], s: 1.2 }, { p: [11, 0, 4], s: 1.05 }, { p: [-14, 0, -2], s: 1.4 }, { p: [14, 0, 17], s: 1.1 },
    { p: [-8, 0, 22], s: 0.95 }, { p: [9.5, 0, 26], s: 1.3 }, { p: [-18, 0, 16], s: 1.2 }, { p: [19, 0, -8], s: 1.5 },
    { p: [-4, 0, 30], s: 1.0 }, { p: [3, 0, -20], s: 1.5 },
  ];
  return (
    <group>
      <Sky />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} material={grass} receiveShadow>
        <planeGeometry args={[220, 220]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, L.frontZ + 13]} material={path} receiveShadow>
        <planeGeometry args={[1.6, 22]} />
      </mesh>
      {/* spawn pad */}
      <mesh position={[L.spawn[0], 0.06, L.spawn[2]]} material={padMat} receiveShadow castShadow>
        <boxGeometry args={[2.2, 0.12, 2.2]} />
      </mesh>
      <Box s={[2.4, 0.06, 2.4]} p={[L.spawn[0], 0.03, L.spawn[2]]} color="#16181c" />
      {trees.map((t, i) => <DeadTree key={i} p={t.p} s={t.s} seed={i * 31 + 5} />)}
      {/* fence */}
      {Array.from({ length: 26 }).map((_, i) => {
        const x = -13 + i;
        if (Math.abs(x) < 1.2) return null;
        return <Box key={i} s={[0.12, 1.1 - (i % 4 === 1 ? 0.3 : 0), 0.08]} p={[x, 0.55, 25]} r={[0, 0, i % 7 === 3 ? 0.35 : (i % 5) * 0.02]} color="#2c2620" rough={1} />;
      })}
      <Box s={[11.5, 0.08, 0.06]} p={[-6.9, 0.85, 25]} color="#2c2620" />
      <Box s={[11.5, 0.08, 0.06]} p={[6.9, 0.8, 25]} color="#2c2620" r={[0, 0, 0.02]} />
      {/* mailbox + overgrown bushes */}
      <Box s={[0.08, 1.1, 0.08]} p={[-1.6, 0.55, 24]} color="#2a2420" />
      <Box s={[0.3, 0.28, 0.5]} p={[-1.6, 1.2, 24]} color="#3a1414" metal={0.4} />
      {([[-3, 5.5], [3.6, 5.6], [-5.5, 6.2], [6.4, 7], [-7, 12], [2.6, 18]] as const).map(([x, z], i) => (
        <Box key={i} s={[1.2 + (i % 3) * 0.4, 0.7 + (i % 2) * 0.3, 1.0]} p={[x, 0.4, z]} color="#18221a" rough={1} r={[0, i, 0]} />
      ))}
      {/* distant hills */}
      {([[-60, -80, 40, 16], [40, -90, 60, 20], [100, -20, 40, 14], [-100, 30, 50, 18], [10, 110, 80, 12]] as const).map(([x, z, w, h], i) => (
        <Box key={i} s={[w, h, 30]} p={[x, h / 2 - 2, z]} r={[0, i * 0.7, 0]} color="#0b1016" rough={1} cast={false} />
      ))}
      <Lamppost on={lamp} />
    </group>
  );
};
