import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Avatar, type Look } from "./Avatar";
import type { Shot, WorldState } from "./direct";
import { mulberry32, type V3 } from "./lib/time";

export const LOOKS: Record<string, Look> = {
  milo: { skin: "#f1c29a", shirt: "#ff6a2b", graphic: "bolt", pants: "#2f4a8a", shoes: "#2a2a30", sole: "#ffffff", hair: "curly", hairColor: "#2b1a12" },
  grandpa: { skin: "#f0c7a6", shirt: "#5f8f5a", sleeve: "#5f8f5a", graphic: "none", pants: "#8a8f99", shoes: "#5a3a22", sole: "#3a2414", hair: "tufts", hairColor: "#f2efe9", mustache: true, glasses: true },
  mailman: { skin: "#a86f4a", shirt: "#3d77d6", graphic: "letter", pants: "#1f3c78", shoes: "#2a2a30", hair: "cap", hairColor: "#1e1410", capColor: "#2457c5", bag: true },
  e1: { skin: "#ffd9b8", shirt: "#ff5fa2", graphic: "heart", pants: "#ffffff", shoes: "#ff3b5c", hair: "ponytail", hairColor: "#e8a23a", lashes: true },
  e2: { skin: "#7a4b30", shirt: "#ffd23a", graphic: "none", pants: "#3b3b46", shoes: "#ffffff", sole: "#e33", hair: "afro", hairColor: "#1b120d" },
  e3: { skin: "#f3c9a8", shirt: "#8b5cf6", graphic: "none", pants: "#2c2c35", shoes: "#ffffff", hair: "bun", hairColor: "#5a3622", lashes: true },
  e4: { skin: "#e0ac84", shirt: "#26c6a0", graphic: "none", pants: "#2f4a8a", shoes: "#ff8a1a", hair: "spiky", hairColor: "#7a4a1d" },
};

const CameraRig: React.FC<{ s: Shot }> = ({ s }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  camera.position.set(...s.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(...s.look);
  camera.rotateZ(s.roll);
  camera.fov = s.fov; camera.near = 0.05; camera.far = 400;
  camera.updateProjectionMatrix();
  return null;
};

const Sky: React.FC = () => {
  const scene = useThree((s) => s.scene);
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 512;
    const g = c.getContext("2d")!; const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, "#1f6fe0"); gr.addColorStop(0.55, "#5aa8ff"); gr.addColorStop(1, "#cfe9ff");
    g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, []);
  useEffect(() => { scene.background = tex; scene.fog = new THREE.Fog("#cfe9ff", 90, 260); return () => { tex.dispose(); scene.background = null; scene.fog = null; }; }, [scene, tex]);
  return null;
};

const box = (w: number, h: number, d: number, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, r);

/** sunny little town: road, pavements, pastel houses, trees, white fences, puffy clouds */
const Town: React.FC = () => {
  const geo = useMemo(() => ({
    house: box(6, 4.2, 5, 0.12), door: box(1.1, 2.0, 0.12, 0.04), win: box(1.2, 1.1, 0.1, 0.04), chim: box(0.7, 1.6, 0.7, 0.06),
    post: box(0.14, 1.0, 0.14, 0.03), rail: box(2.2, 0.12, 0.08, 0.03), trunk: new THREE.CylinderGeometry(0.22, 0.3, 2.4, 10),
    roof: new THREE.CylinderGeometry(3.3, 3.3, 6.4, 3, 1), puff: new THREE.SphereGeometry(1, 18, 12), line: box(1.4, 0.02, 0.18, 0.01),
  }), []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const houses = [
    { x: -15, c: "#ffb3c7", r: "#d9485f" }, { x: -7.5, c: "#9fd8ff", r: "#2f6fd6" }, { x: 0, c: "#ffe08a", r: "#e0662f" },
    { x: 7.5, c: "#b9f2a1", r: "#3e8f4a" }, { x: 15, c: "#d9b8ff", r: "#7a4fd1" }, { x: 22.5, c: "#ffc79a", r: "#c2452f" },
  ];
  const rnd = mulberry32(5);
  const clouds = Array.from({ length: 9 }, (_, i) => ({ p: [-60 + i * 16 + rnd() * 8, 26 + rnd() * 16, -70 - rnd() * 40] as V3, s: 3 + rnd() * 3 }));
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#73cf4f" roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[400, 5.2]} /><meshStandardMaterial color="#7d8591" roughness={0.9} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, s * 3.6]} receiveShadow><boxGeometry args={[400, 2.0, 0.12]} /><meshStandardMaterial color="#d8dde3" roughness={0.85} /></mesh>)}
      {Array.from({ length: 30 }, (_, i) => <mesh key={i} geometry={geo.line} position={[-60 + i * 3, 0.02, 0]} receiveShadow><meshStandardMaterial color="#ffffff" /></mesh>)}
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, -9.5]}>
          <mesh geometry={geo.house} position={[0, 2.1, 0]} castShadow receiveShadow><meshStandardMaterial color={h.c} roughness={0.7} /></mesh>
          <mesh geometry={geo.roof} position={[0, 5.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.62]} castShadow><meshStandardMaterial color={h.r} roughness={0.6} flatShading /></mesh>
          <mesh geometry={geo.chim} position={[1.6, 6.0, -0.8]} castShadow><meshStandardMaterial color="#b0553a" /></mesh>
          <mesh geometry={geo.door} position={[0, 1.0, 2.52]}><meshStandardMaterial color="#8a5a2e" /></mesh>
          {[-1.9, 1.9].map((x) => <mesh key={x} geometry={geo.win} position={[x, 2.4, 2.52]}><meshStandardMaterial color="#bfe6ff" emissive="#9fd4ff" emissiveIntensity={0.25} roughness={0.2} /></mesh>)}
          {[-2.2, 0, 2.2].map((x) => <group key={x} position={[x * 1.0, 0, 4.6]}>
            <mesh geometry={geo.post} position={[-1.05, 0.5, 0]} castShadow><meshStandardMaterial color="#ffffff" /></mesh>
            <mesh geometry={geo.rail} position={[0, 0.7, 0]} castShadow><meshStandardMaterial color="#ffffff" /></mesh>
            <mesh geometry={geo.rail} position={[0, 0.35, 0]} castShadow><meshStandardMaterial color="#ffffff" /></mesh>
          </group>)}
        </group>
      ))}
      {[-11.2, 3.7, 18.8, -19].map((x, i) => (
        <group key={i} position={[x, 0, -6.2 - (i % 2) * 0.6]}>
          <mesh geometry={geo.trunk} position={[0, 1.2, 0]} castShadow><meshStandardMaterial color="#8a5a2e" /></mesh>
          {[[0, 3.0, 0, 1.5], [0.8, 2.6, 0.3, 1.1], [-0.8, 2.7, -0.2, 1.15], [0, 3.8, 0, 1.0]].map(([px, py, pz, s], j) => (
            <mesh key={j} geometry={geo.puff} position={[px, py, pz]} scale={[s, s, s]} castShadow><meshStandardMaterial color={j % 2 ? "#3fae3a" : "#4cc443"} roughness={0.8} /></mesh>
          ))}
        </group>
      ))}
      {clouds.map((c, i) => (
        <group key={i} position={c.p} scale={[c.s, c.s, c.s]}>
          {[[0, 0, 0, 1.2], [1.2, -0.2, 0, 0.9], [-1.2, -0.25, 0.1, 0.85], [0.5, 0.6, 0, 0.8]].map(([x, y, z, s], j) => (
            <mesh key={j} geometry={geo.puff} position={[x, y, z]} scale={[s, s * 0.85, s]}><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.55} roughness={1} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** wooden warning sign with a painted canvas board */
const Sign: React.FC = () => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
    g.fillStyle = "#e9b46a"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(120,70,30,0.18)"; g.fillRect(0, 20 + i * 42, 512, 3); }
    g.strokeStyle = "#7a4a1d"; g.lineWidth = 14; g.strokeRect(7, 7, 498, 242);
    g.fillStyle = "#d8262f"; g.font = "900 88px Inter"; g.textAlign = "center"; g.fillText("SHHH!", 256, 108);
    g.fillStyle = "#2a1a10"; g.font = "900 44px Inter"; g.fillText("DON'T WAKE", 256, 168); g.fillText("THE DUCK", 256, 216);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <group position={[-2.6, 0, -4.9]} rotation={[0, 0.35, 0]}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.9, 1.0, -0.06]} castShadow><boxGeometry args={[0.16, 2.0, 0.16]} /><meshStandardMaterial color="#7a4a1d" /></mesh>)}
      <mesh position={[0, 1.75, 0]} castShadow><boxGeometry args={[2.4, 1.2, 0.1]} /><meshStandardMaterial color="#e9b46a" /></mesh>
      <mesh position={[0, 1.75, 0.052]}><planeGeometry args={[2.4, 1.2]} /><meshStandardMaterial map={tex} roughness={0.8} /></mesh>
    </group>
  );
};

/** the giant rubber duck that sleeps behind the houses */
const Duck: React.FC<{ w: WorldState; t: number }> = ({ w, t }) => {
  const d = w.duck;
  const zTex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 128; c.height = 128; const g = c.getContext("2d")!;
    g.font = "900 110px Inter"; g.textAlign = "center"; g.lineWidth = 12; g.strokeStyle = "#1d3b78"; g.strokeText("Z", 64, 104); g.fillStyle = "#ffffff"; g.fillText("Z", 64, 104);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  useEffect(() => () => zTex.dispose(), [zTex]);
  const yellow = "#ffd21f", orange = "#ff8a1a";
  const eye = (side: number, open: number) => (
    <group position={[side * 1.45, 0.75, 2.75]} rotation={[0, side * 0.35, 0]}>
      <mesh scale={[0.62, 0.62 * Math.max(0.1, open), 0.3]}><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#141016" roughness={0.25} /></mesh>
      {open > 0.4 && <mesh position={[-0.18, 0.22 * open, 0.25]} scale={[0.17, 0.17, 0.1]}><sphereGeometry args={[1, 12, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>}
      {open > 0.4 && <mesh position={[0.15, -0.12, 0.27]} scale={[0.08, 0.08, 0.05]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>}
    </group>
  );
  return (
    <group position={d.pos} rotation={[0, d.rotY, 0]} scale={[d.scale * d.sx, d.scale * d.sy, d.scale * d.sx]}>
      <mesh position={[0, 4.2, 0]} scale={[7.2, 4.6, 6.2]} castShadow receiveShadow><sphereGeometry args={[1, 40, 28]} /><meshStandardMaterial color={yellow} roughness={0.28} /></mesh>
      <mesh position={[0, 7.0, -5.6]} rotation={[-0.6, 0, 0]} scale={[2.2, 3.4, 1.6]} castShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={yellow} roughness={0.28} /></mesh>
      <mesh position={[5.6, 5.2, -0.6]} rotation={[0, 0, -0.5]} scale={[1.2, 2.6, 3.6]} castShadow><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#ffc400" roughness={0.3} /></mesh>
      <mesh position={[-5.6, 5.2, -0.6]} rotation={[0, 0, 0.5]} scale={[1.2, 2.6, 3.6]} castShadow><sphereGeometry args={[1, 20, 14]} /><meshStandardMaterial color="#ffc400" roughness={0.3} /></mesh>
      <group position={[0, 10.6, 2.6]} rotation={[d.headPitch, d.headYaw, d.headRoll]}>
        <mesh scale={[3.6, 3.4, 3.4]} castShadow><sphereGeometry args={[1, 36, 26]} /><meshStandardMaterial color={yellow} roughness={0.28} /></mesh>
        <mesh position={[0, -0.75, 3.1]} scale={[2.1, 0.55 + 0.25 * d.beakOpen, 1.7]} castShadow><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color={orange} roughness={0.32} /></mesh>
        {d.beakOpen > 0.05 && <mesh position={[0, -0.95, 3.3]} scale={[1.5, 0.35 * d.beakOpen, 1.2]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#7a1d1d" /></mesh>}
        {eye(-1, d.eyeL)}{eye(1, d.eyeR)}
        {[-1, 1].map((s) => <mesh key={s} position={[s * 2.4, -0.35, 2.3]} scale={[0.55, 0.32, 0.2]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#ff8a8a" transparent opacity={0.55} /></mesh>)}
      </group>
      {d.zzz > 0.01 && [0, 1, 2].map((i) => {
        const ph = ((t * 0.45 + i / 3) % 1);
        return <sprite key={i} position={[2.8 + ph * 3.5, 13.5 + ph * 5, 3 + ph]} scale={[1.2 + ph * 1.6, 1.2 + ph * 1.6, 1]}>
          <spriteMaterial map={zTex} transparent opacity={d.zzz * Math.sin(ph * Math.PI)} depthWrite={false} fog={false} />
        </sprite>;
      })}
    </group>
  );
};

/** sneeze spray: tiny white droplets */
const Spray: React.FC<{ origin: V3; k: number; dir: number }> = ({ origin, k, dir }) => {
  if (k <= 0 || k >= 1) return null;
  const rnd = mulberry32(9);
  return <group position={origin} rotation={[0, dir, 0]}>{Array.from({ length: 30 }, (_, i) => {
    const a = (rnd() - 0.5) * 1.2, b = (rnd() - 0.3) * 0.7, sp = 0.8 + rnd() * 1.4;
    const r = k * sp;
    return <mesh key={i} position={[Math.sin(a) * r, Math.sin(b) * r - k * k * 0.6, Math.cos(a) * r]} scale={[0.017, 0.017, 0.017]}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#e9f6ff" transparent opacity={1 - k} /></mesh>;
  })}</group>;
};

export const World: React.FC<{ w: WorldState; t: number }> = ({ w, t }) => (
  <>
    <CameraRig s={w.cam} />
    <Sky />
    <hemisphereLight args={["#cfe7ff", "#7cc35a", 1.25]} />
    <ambientLight intensity={0.25} />
    <directionalLight position={[-14, 26, 16]} intensity={2.8} color="#fff4e0" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} shadow-camera-far={90} shadow-bias={-0.0004} shadow-normalBias={0.03} />
    <directionalLight position={[12, 8, 14]} intensity={0.6} color="#ffe2c8" />
    <Town />
    <Sign />
    <Duck w={w} t={t} />
    {Object.entries(w.actors).map(([id, p]) => <Avatar key={id} p={p} look={LOOKS[id]} t={t} />)}
    <Spray origin={w.spray.origin} k={w.spray.k} dir={w.spray.dir} />
  </>
);
