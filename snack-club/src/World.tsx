import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Avatar, type Look } from "./Avatar";
import { BX, HX, MQ, MQ_ROT, type Shot, type WorldState } from "./direct";
import { mulberry32, type V3 } from "./lib/time";

export const LOOKS: Record<string, Look> = {
  milo: { skin: "#f1c29a", shirt: "#ff6a2b", graphic: "bolt", pants: "#2f4a8a", shoes: "#2a2a30", sole: "#ffffff", hair: "curly", hairColor: "#2b1a12" },
  janitor: { skin: "#c98e65", shirt: "#5f7f99", graphic: "none", pants: "#4d6a82", shoes: "#3a2a1e", sole: "#222", hair: "cap", hairColor: "#3a2a20", capColor: "#45627c", mustache: true },
  greg: { skin: "#f6d2b5", shirt: "#d9a53a", sleeve: "#ffffff", graphic: "tie", pants: "#5b5f6b", shoes: "#5a3a22", sole: "#3a2414", hair: "neat", hairColor: "#c9852f", glasses: true },
  principal: { skin: "#e3b08c", shirt: "#4b3a8f", sleeve: "#4b3a8f", graphic: "tie", pants: "#2c2a44", shoes: "#1d1d22", sole: "#111", hair: "bun", hairColor: "#a7a7b0", glasses: true, lashes: true },
  grandpa: { skin: "#f0c7a6", shirt: "#5f8f5a", graphic: "none", pants: "#8a8f99", shoes: "#5a3a22", sole: "#3a2414", hair: "tufts", hairColor: "#f2efe9", mustache: true, glasses: true },
  mailman: { skin: "#a86f4a", shirt: "#3d77d6", graphic: "letter", pants: "#1f3c78", shoes: "#2a2a30", hair: "cap", hairColor: "#1e1410", capColor: "#2457c5", bag: true },
  e1: { skin: "#ffd9b8", shirt: "#ff5fa2", graphic: "heart", pants: "#ffffff", shoes: "#ff3b5c", hair: "ponytail", hairColor: "#e8a23a", lashes: true },
  e2: { skin: "#7a4b30", shirt: "#ffd23a", graphic: "none", pants: "#3b3b46", shoes: "#ffffff", sole: "#e33", hair: "afro", hairColor: "#1b120d" },
  e3: { skin: "#f3c9a8", shirt: "#8b5cf6", graphic: "none", pants: "#2c2c35", shoes: "#ffffff", hair: "bun", hairColor: "#5a3622", lashes: true },
  e4: { skin: "#e0ac84", shirt: "#26c6a0", graphic: "none", pants: "#2f4a8a", shoes: "#ff8a1a", hair: "spiky", hairColor: "#7a4a1d" },
};

const CameraRig: React.FC<{ s: Shot }> = ({ s }) => {
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  camera.position.set(...s.pos); camera.up.set(0, 1, 0); camera.lookAt(...s.look); camera.rotateZ(s.roll);
  camera.fov = s.fov; camera.near = 0.05; camera.far = 400; camera.updateProjectionMatrix();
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

/** canvas text board (memoised by its text) */
const useText = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
};
const board = (lines: string[], bg: string, fg: string, border: string, size = 0.2) => (g: CanvasRenderingContext2D) => {
  const W = g.canvas.width, H = g.canvas.height;
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = border; g.lineWidth = Math.round(H * 0.05); g.strokeRect(H * 0.025, H * 0.025, W - H * 0.05, H - H * 0.05);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg;
  let fs = Math.min(H * size, (H * 0.86) / (lines.length * 1.18));
  g.font = `900 ${fs}px Inter`;
  const wmax = Math.max(...lines.map((l) => g.measureText(l).width));
  if (wmax > W * 0.6) { fs *= (W * 0.6) / wmax; g.font = `900 ${fs}px Inter`; }
  const lh = fs * 1.18;
  lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * lh + fs * 0.04));
};

const rbox = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, r);
const M: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number }> = ({ c, r = 0.6, m = 0, e, ei = 0 }) => <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} />;

/** sunny street with the school in the middle */
const Exterior: React.FC<{ w: WorldState }> = ({ w }) => {
  const geo = useMemo(() => ({
    house: rbox(6, 4.2, 5, 0.12), door: rbox(1.1, 2.0, 0.12, 0.04), win: rbox(1.2, 1.1, 0.1, 0.04),
    roof: new THREE.CylinderGeometry(3.3, 3.3, 6.4, 3, 1), puff: new THREE.SphereGeometry(1, 18, 12), line: rbox(1.4, 0.02, 0.18, 0.01),
    trunk: new THREE.CylinderGeometry(0.22, 0.3, 2.4, 10), school: rbox(18, 7, 7, 0.2), swin: rbox(1.6, 1.4, 0.12, 0.05),
  }), []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const sign = useText("SCHOOL", 1024, 256, board(["SUNNYVALE SCHOOL"], "#ffffff", "#c9503c", "#2457c5", 0.6));
  const marquee = useText(w.marquee, 768, 384, board(w.marquee.split("|"), "#fffdf2", "#d8262f", "#2457c5", 0.4));
  const houses = [{ x: -26, c: "#ffb3c7", r: "#d9485f" }, { x: -17, c: "#9fd8ff", r: "#2f6fd6" }, { x: 17, c: "#b9f2a1", r: "#3e8f4a" }, { x: 26, c: "#d9b8ff", r: "#7a4fd1" }];
  const rnd = mulberry32(5);
  const clouds = Array.from({ length: 9 }, (_, i) => ({ p: [-60 + i * 16 + rnd() * 8, 26 + rnd() * 16, -70 - rnd() * 40] as V3, s: 3 + rnd() * 3 }));
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><M c="#73cf4f" r={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[120, 5.2]} /><M c="#7d8591" r={0.9} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.06, s * 3.6]} receiveShadow><boxGeometry args={[120, 0.12, 2.0]} /><M c="#d8dde3" r={0.85} /></mesh>)}
      {Array.from({ length: 40 }, (_, i) => <mesh key={i} geometry={geo.line} position={[-60 + i * 3, 0.02, 0]}><M c="#ffffff" /></mesh>)}
      {/* school */}
      <group position={[0, 0, -16]}>
        <mesh geometry={geo.school} position={[0, 3.5, 0]} castShadow receiveShadow><M c="#c9503c" r={0.8} /></mesh>
        <mesh position={[0, 7.1, 0]} castShadow><boxGeometry args={[18.6, 0.4, 7.6]} /><M c="#f4efe6" /></mesh>
        <mesh position={[0, 3.6, 3.52]}><boxGeometry args={[18.2, 0.25, 0.1]} /><M c="#f4efe6" /></mesh>
        {[-7, -4.5, 4.5, 7].flatMap((x) => [1.9, 5.3].map((y) => <mesh key={`${x}${y}`} geometry={geo.swin} position={[x, y, 3.52]}><M c="#bfe6ff" e="#9fd4ff" ei={0.25} r={0.2} /></mesh>))}
        <mesh position={[0, 1.4, 3.56]}><boxGeometry args={[3.0, 2.8, 0.12]} /><M c="#2a9d8f" r={0.4} /></mesh>
        <mesh position={[0, 1.4, 3.63]}><boxGeometry args={[0.06, 2.8, 0.02]} /><M c="#1d6f66" /></mesh>
        <mesh position={[0, 5.3, 3.6]}><planeGeometry args={[7.0, 1.75]} /><meshStandardMaterial map={sign} roughness={0.6} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.1 + i * 0.12, 4.4 - i * 0.35]} receiveShadow castShadow><boxGeometry args={[4.4 - i * 0.5, 0.2, 0.6]} /><M c="#e6e1d8" /></mesh>)}
        <mesh position={[-10.5, 5, 4]} castShadow><cylinderGeometry args={[0.07, 0.07, 10, 8]} /><M c="#dfe3e8" m={0.6} r={0.3} /></mesh>
        <mesh position={[-9.7, 9.1, 4]}><boxGeometry args={[1.6, 1.0, 0.04]} /><M c="#ffd23a" /></mesh>
      </group>
      {/* marquee board on the lawn */}
      <group position={MQ} rotation={[0, MQ_ROT, 0]}>
        {[-1.35, 1.35].map((x) => <mesh key={x} position={[x, 0.9, 0]} castShadow><boxGeometry args={[0.2, 1.8, 0.2]} /><M c="#2457c5" /></mesh>)}
        <mesh position={[0, 2.25, 0]} castShadow><boxGeometry args={[3.2, 1.6, 0.16]} /><M c="#2457c5" /></mesh>
        <mesh position={[0, 2.25, 0.085]}><planeGeometry args={[3.0, 1.45]} /><meshStandardMaterial map={marquee} roughness={0.5} /></mesh>
      </group>
      {houses.map((h, i) => (
        <group key={i} position={[h.x, 0, -9.5]}>
          <mesh geometry={geo.house} position={[0, 2.1, 0]} castShadow receiveShadow><M c={h.c} r={0.7} /></mesh>
          <mesh geometry={geo.roof} position={[0, 5.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.62]} castShadow><meshStandardMaterial color={h.r} roughness={0.6} flatShading /></mesh>
          <mesh geometry={geo.door} position={[0, 1.0, 2.52]}><M c="#8a5a2e" /></mesh>
          {[-1.9, 1.9].map((x) => <mesh key={x} geometry={geo.win} position={[x, 2.4, 2.52]}><M c="#bfe6ff" e="#9fd4ff" ei={0.25} r={0.2} /></mesh>)}
        </group>
      ))}
      {[-11.5, 11.5, -21.5, 21.5].map((x, i) => (
        <group key={i} position={[x, 0, -7 - (i % 2) * 0.6]}>
          <mesh geometry={geo.trunk} position={[0, 1.2, 0]} castShadow><M c="#8a5a2e" /></mesh>
          {[[0, 3.0, 0, 1.5], [0.8, 2.6, 0.3, 1.1], [-0.8, 2.7, -0.2, 1.15], [0, 3.8, 0, 1.0]].map(([px, py, pz, s], j) => (
            <mesh key={j} geometry={geo.puff} position={[px, py, pz]} scale={[s, s, s]} castShadow><M c={j % 2 ? "#3fae3a" : "#4cc443"} r={0.8} /></mesh>
          ))}
        </group>
      ))}
      {clouds.map((c, i) => (
        <group key={i} position={c.p} scale={[c.s, c.s, c.s]}>
          {[[0, 0, 0, 1.2], [1.2, -0.2, 0, 0.9], [-1.2, -0.25, 0.1, 0.85], [0.5, 0.6, 0, 0.8]].map(([x, y, z, s], j) => (
            <mesh key={j} geometry={geo.puff} position={[x, y, z]} scale={[s, s * 0.85, s]}><M c="#ffffff" e="#ffffff" ei={0.55} r={1} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** school bathroom: tiles, three stalls, sink counter + mirror, door, clock, whiteboard, bucket table with snacks */
const Bathroom: React.FC<{ w: WorldState }> = ({ w }) => {
  const tile = useText("tile", 256, 256, (g) => { g.fillStyle = "#cfeee6"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#a9d6cc"; g.lineWidth = 6; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } }, [4, 2]);
  const floor = useText("floor", 256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#ffffff" : "#7fc7e8"; g.fillRect(x * 64, y * 64, 64, 64); } }, [6, 6]);
  const agenda = useText("agenda", 768, 448, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 768, 448); g.strokeStyle = "#9aa0a8"; g.lineWidth = 20; g.strokeRect(10, 10, 748, 428);
    g.fillStyle = "#2457c5"; g.font = "900 86px Inter"; g.textAlign = "left"; g.fillText("AGENDA", 60, 110);
    g.fillStyle = "#1d1714"; g.font = "800 60px Inter"; g.fillText("1. chips", 70, 210); g.fillText("2. more chips", 70, 290); g.fillText("3. ???", 70, 370);
    g.strokeStyle = "#d8262f"; g.lineWidth = 8; g.beginPath(); g.ellipse(560, 300, 120, 70, 0.2, 0, Math.PI * 2); g.stroke();
  });
  const d = w.bathDoor;
  const clockA = w.clock;
  const cans = ["#e8322b", "#2f6fd6", "#3fae3a"];
  return (
    <group position={[BX, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial map={floor} roughness={0.3} /></mesh>
      {/* walls (north, west, east, south with door gap) */}
      <mesh position={[0, 1.7, -4.05]}><boxGeometry args={[8.2, 3.4, 0.1]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      <mesh position={[-4.05, 1.7, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[8.2, 3.4, 0.1]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      <mesh position={[4.05, 1.7, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[8.2, 3.4, 0.1]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      <mesh position={[-1.0, 1.7, 4.05]}><boxGeometry args={[6.2, 3.4, 0.1]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      <mesh position={[3.65, 1.7, 4.05]}><boxGeometry args={[0.9, 3.4, 0.1]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      <mesh position={[2.6, 2.8, 4.05]}><boxGeometry args={[1.3, 1.2, 0.1]} /><meshStandardMaterial map={tile} roughness={0.4} /></mesh>
      {/* warm hallway light behind the door */}
      <mesh position={[2.6, 1.1, 4.6]}><planeGeometry args={[1.3, 2.3]} /><meshBasicMaterial color="#fff1d0" /></mesh>
      <group position={[2.05, 0, 4.0]} rotation={[0, -1.7 * d, 0]}>
        <mesh position={[0.55, 1.1, 0]} castShadow><boxGeometry args={[1.1, 2.2, 0.08]} /><M c="#2a9d8f" r={0.45} /></mesh>
        <mesh position={[0.95, 1.05, -0.07]}><boxGeometry args={[0.08, 0.3, 0.06]} /><M c="#dfe3e8" m={0.7} r={0.25} /></mesh>
      </group>
      {/* clock above the door */}
      <group position={[2.6, 2.95, 3.98]} rotation={[0, Math.PI, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.28, 0.28, 0.06, 32]} /><M c="#ffffff" /></mesh>
        <mesh position={[0, 0, 0.035]} rotation={[0, 0, -clockA]}><boxGeometry args={[0.03, 0.4, 0.01]} /><M c="#1d1714" /></mesh>
        <mesh position={[0, 0, 0.04]} rotation={[0, 0, -clockA / 12]}><boxGeometry args={[0.04, 0.26, 0.01]} /><M c="#d8262f" /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.03, 8, 32]} /><M c="#2457c5" /></mesh>
      </group>
      {/* stalls */}
      {[-1.6, -0.2, 1.2, 2.6].map((x) => <mesh key={x} position={[x, 1.25, -3.2]} castShadow receiveShadow><boxGeometry args={[0.06, 2.0, 1.6]} /><M c="#5bbfd6" r={0.5} /></mesh>)}
      {[-0.9, 0.5, 1.9].map((x, i) => <mesh key={x} position={[x + 0.02, 1.25, -2.42]} rotation={[0, i === 1 ? 0.35 : 0.05, 0]} castShadow><boxGeometry args={[1.25, 1.95, 0.05]} /><M c="#4aa9c2" r={0.5} /></mesh>)}
      {/* sink counter + mirror */}
      <mesh position={[-3.65, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[0.75, 0.9, 3.4]} /><M c="#eef1f4" r={0.35} /></mesh>
      <mesh position={[-3.65, 0.92, 0]}><boxGeometry args={[0.8, 0.06, 3.5]} /><M c="#c7ced6" r={0.25} /></mesh>
      {[-1.0, 1.0].map((z) => <group key={z} position={[-3.6, 0.96, z]}>
        <mesh scale={[0.25, 0.05, 0.3]}><sphereGeometry args={[1, 16, 10]} /><M c="#ffffff" r={0.2} /></mesh>
        <mesh position={[-0.3, 0.12, 0]}><cylinderGeometry args={[0.025, 0.025, 0.24, 8]} /><M c="#dfe3e8" m={0.8} r={0.2} /></mesh>
        <mesh position={[-0.22, 0.23, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.18, 8]} /><M c="#dfe3e8" m={0.8} r={0.2} /></mesh>
      </group>)}
      <mesh position={[-3.98, 1.9, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[3.2, 1.2]} /><M c="#cfe8f5" m={0.6} r={0.08} /></mesh>
      {/* whiteboard */}
      <mesh position={[3.97, 1.65, 0.6]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.4, 1.4]} /><meshStandardMaterial map={agenda} roughness={0.4} /></mesh>
      {/* bucket table + snacks (only once the meetings start) */}
      {w.meeting && <group position={[0.8, 0, 0.8]}>
        <mesh position={[0, 0.28, 0]} castShadow><cylinderGeometry args={[0.32, 0.38, 0.56, 18]} /><M c="#ffb020" r={0.5} /></mesh>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 0.06, 0.9]} /><M c="#b97a45" r={0.7} /></mesh>
        {[[-0.4, 0.2, "#e8322b"], [0.0, -0.2, "#3fae3a"], [0.4, 0.15, "#2f6fd6"]].map(([x, z, c], i) => <mesh key={i} position={[x as number, 0.72, z as number]} rotation={[-1.2, 0.3 * i, 0]} castShadow><boxGeometry args={[0.24, 0.3, 0.08]} /><M c={c as string} r={0.35} /></mesh>)}
        {cans.map((c, i) => <mesh key={c} position={[-0.25 + i * 0.25, 0.71, -0.3 + (i % 2) * 0.55]} castShadow><cylinderGeometry args={[0.05, 0.05, 0.16, 14]} /><M c={c} m={0.5} r={0.3} /></mesh>)}
        <mesh position={[0.2, 0.64, 0.25]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.18, 0.15, 0.03, 20]} /><M c="#ffffff" /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0.15 + i * 0.07, 0.67, 0.22 + (i % 2) * 0.06]} rotation={[0.2, 0, 0.1 * i]}><cylinderGeometry args={[0.05, 0.05, 0.02, 14]} /><M c="#b8783a" /></mesh>)}
      </group>}
      {w.seats.map(([x, z], i) => <mesh key={i} position={[x - BX, 0.2, z]} castShadow><cylinderGeometry args={[0.22, 0.25, 0.4, 16]} /><M c={["#2f6fd6", "#ffd23a", "#e8322b", "#3fae3a", "#8b5cf6"][i % 5]} r={0.5} /></mesh>)}
    </group>
  );
};

/** hallway with lockers and the bathroom door */
const Hallway: React.FC<{ w: WorldState }> = ({ w }) => {
  const doorSign = useText(w.doorSign, 512, 384, board(w.doorSign.split("|"), "#ffffff", "#1d1714", "#d8262f", 0.4));
  const banner = useText("FRIDAY", 1024, 256, board(["IT'S FRIDAY!"], "#ffd23a", "#d8262f", "#d8262f", 0.6));
  const floor = useText("hfloor", 256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#efe6d2" : "#e2d3b4"; g.fillRect(x * 64, y * 64, 64, 64); } }, [14, 2]);
  const lockerXs = Array.from({ length: 34 }, (_, i) => -10 + i * 0.62).filter((x) => Math.abs(x - 4) > 0.9);
  const colors = ["#2f6fd6", "#2f6fd6", "#e8322b", "#2f6fd6", "#ffb020"];
  return (
    <group position={[HX, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[28, 4.4]} /><meshStandardMaterial map={floor} roughness={0.25} /></mesh>
      {[-1, 1].map((s) => <group key={s}>
        <mesh position={[0, 1.8, s * 2.25]}><boxGeometry args={[28, 3.6, 0.1]} /><M c="#f6ead0" r={0.8} /></mesh>
        <mesh position={[0, 0.45, s * 2.18]}><boxGeometry args={[28, 0.9, 0.04]} /><M c="#7fc7e8" r={0.6} /></mesh>
      </group>)}
      <mesh position={[11, 1.8, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[4.6, 3.6, 0.1]} /><M c="#f6ead0" r={0.8} /></mesh>
      <mesh position={[-14, 1.8, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[4.6, 3.6, 0.1]} /><M c="#f6ead0" r={0.8} /></mesh>
      {lockerXs.flatMap((x, i) => [-1, 1].map((s) => (
        <group key={`${i}${s}`} position={[x, 0, s * 1.98]}>
          <mesh position={[0, 0.98, 0]} castShadow receiveShadow><boxGeometry args={[0.58, 1.9, 0.4]} /><M c={colors[(i + (s > 0 ? 2 : 0)) % colors.length]} r={0.35} m={0.2} /></mesh>
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, 1.6 + k * 0.07, -s * 0.205]}><boxGeometry args={[0.36, 0.025, 0.01]} /><M c="#1d2a44" /></mesh>)}
          <mesh position={[0.18, 1.0, -s * 0.21]}><boxGeometry args={[0.04, 0.16, 0.02]} /><M c="#dfe3e8" m={0.7} r={0.25} /></mesh>
        </group>
      )))}
      {/* bathroom door on the north wall */}
      <group position={[4, 0, -2.18]}>
        <mesh position={[0, 1.2, 0]}><boxGeometry args={[1.3, 2.4, 0.08]} /><M c="#2a9d8f" r={0.45} /></mesh>
        <mesh position={[0, 1.65, 0.05]}><planeGeometry args={[0.95, 0.72]} /><meshStandardMaterial map={doorSign} roughness={0.6} /></mesh>
        <mesh position={[0.45, 1.1, 0.06]}><boxGeometry args={[0.08, 0.28, 0.05]} /><M c="#dfe3e8" m={0.7} r={0.25} /></mesh>
      </group>
      <mesh position={[-13.93, 2.75, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.4, 0.75]} /><meshStandardMaterial map={banner} roughness={0.6} /></mesh>
    </group>
  );
};

const Stars: React.FC<{ at: V3; k: number; rotY: number }> = ({ at, k, rotY }) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.045 : 0.1, a = (i / 10) * Math.PI * 2 + Math.PI / 2; (i ? s.lineTo : s.moveTo).call(s, Math.cos(a) * r, Math.sin(a) * r); }
    return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
  }, []);
  useEffect(() => () => shape.dispose(), [shape]);
  if (k <= 0) return null;
  return <group position={at} rotation={[0, rotY, 0]}>{[0, 1, 2, 3, 4].map((i) => {
    const ki = Math.min(1, Math.max(0, (k * 5 - i) * 2));
    const pop = ki < 1 ? ki * 1.25 : 1;
    return <mesh key={i} geometry={shape} position={[(i - 2) * 0.24, 0.04 * Math.sin(i * 1.7 + k * 6), 0]} scale={[pop, pop, pop]} rotation={[0, 0, 0.15 * Math.sin(k * 8 + i)]}><M c="#ffd23a" m={0.4} r={0.3} e="#ffb000" ei={0.4} /></mesh>;
  })}</group>;
};

const Confetti: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  if (k <= 0) return null;
  const rnd = mulberry32(3);
  const cols = ["#ff5fa2", "#ffd23a", "#2f6fd6", "#3fae3a", "#ff6a2b", "#8b5cf6"];
  return <group position={at}>{Array.from({ length: 70 }, (_, i) => {
    const x = (rnd() - 0.5) * 3.2, z = (rnd() - 0.5) * 2.4, sp = 0.6 + rnd() * 0.8, y = 2.6 - k * sp * 2.2 + rnd() * 0.6;
    return <mesh key={i} position={[x + 0.15 * Math.sin(k * 9 + i), y, z]} rotation={[k * 7 + i, k * 5 + i * 2, 0]}><planeGeometry args={[0.06, 0.035]} /><meshStandardMaterial color={cols[i % cols.length]} side={THREE.DoubleSide} /></mesh>;
  })}</group>;
};

const Sun: React.FC<{ c: V3 }> = ({ c }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  return (<>
    <primitive object={tgt} position={c} />
    <directionalLight target={tgt} position={[c[0] - 14, 26, c[2] + 16]} intensity={2.6} color="#fff4e0" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-camera-far={90} shadow-bias={-0.0004} shadow-normalBias={0.03} />
  </>);
};

export const World: React.FC<{ w: WorldState; t: number }> = ({ w, t }) => {
  const c: V3 = w.region === "bath" ? [BX, 0, 0] : w.region === "hall" ? [HX, 0, 0] : [0, 0, 0];
  return (
    <>
      <CameraRig s={w.cam} />
      <Sky />
      <hemisphereLight args={["#e6f2ff", w.region === "ext" ? "#7cc35a" : "#d8cbb0", w.region === "ext" ? 1.25 : 1.1]} />
      <ambientLight intensity={w.region === "ext" ? 0.25 : 0.45} />
      <Sun c={c} />
      <directionalLight position={[c[0] + 12, 8, c[2] + 14]} intensity={0.6} color="#ffe2c8" />
      {w.region !== "ext" && <pointLight position={[c[0], 3.2, c[2]]} intensity={14} distance={16} decay={1.4} color="#fff7ea" />}
      {w.region === "hall" && [-7, 7].map((x) => <pointLight key={x} position={[c[0] + x, 3.2, 0]} intensity={10} distance={14} decay={1.4} color="#fff2dc" />)}
      <Exterior w={w} />
      <Bathroom w={w} />
      <Hallway w={w} />
      {Object.entries(w.actors).map(([id, p]) => <Avatar key={id} p={p} look={LOOKS[id]} t={t} />)}
      <Stars at={w.stars.at} k={w.stars.k} rotY={w.stars.rotY} />
      <Confetti at={w.confetti.at} k={w.confetti.k} />
    </>
  );
};
