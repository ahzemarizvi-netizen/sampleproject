import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Avatar, type Look } from "./Avatar";
import { SX, type Shot, type WorldState } from "./direct";
import { mulberry32, type V3 } from "./lib/time";

const MILO: Look = { skin: "#f1c29a", shirt: "#ff6a2b", graphic: "bolt", pants: "#2f4a8a", shoes: "#2a2a30", sole: "#ffffff", hair: "curly", hairColor: "#2b1a12" };
export const LOOKS: Record<string, Look> = {
  milo: MILO,
  miloWork: { ...MILO, shirt: "#2f9e5b", sleeve: "#ff6a2b", graphic: "staff" },
  manager: { skin: "#d9a27a", shirt: "#2f9e5b", graphic: "boss", pants: "#2c2c35", shoes: "#1d1d22", sole: "#111", hair: "tufts", hairColor: "#3a2a20", mustache: true },
  customer: { skin: "#f0c7a6", shirt: "#e78fb3", sleeve: "#f6b8d0", graphic: "none", pants: "#6d5a8f", shoes: "#7a3b2e", sole: "#3a1a14", hair: "bun", hairColor: "#cfcfd6", glasses: true, lashes: true, bag: true },
  e1: { skin: "#ffd9b8", shirt: "#ff5fa2", graphic: "heart", pants: "#ffffff", shoes: "#ff3b5c", hair: "ponytail", hairColor: "#e8a23a", lashes: true },
  e2: { skin: "#7a4b30", shirt: "#ffd23a", graphic: "none", pants: "#3b3b46", shoes: "#ffffff", sole: "#e33", hair: "afro", hairColor: "#1b120d" },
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
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (border) { g.strokeStyle = border; g.lineWidth = Math.round(H * 0.05); g.strokeRect(H * 0.025, H * 0.025, W - H * 0.05, H - H * 0.05); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg;
  let fs = Math.min(H * size, (H * 0.86) / (lines.length * 1.18));
  g.font = `900 ${fs}px Inter`;
  const wmax = Math.max(...lines.map((l) => g.measureText(l).width));
  if (wmax > W * 0.6) { fs *= (W * 0.6) / wmax; g.font = `900 ${fs}px Inter`; }
  const lh = fs * 1.18;
  lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * lh + fs * 0.04));
};

const rbox = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, r);
const M: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number; o?: number }> = ({ c, r = 0.6, m = 0, e, ei = 0, o }) =>
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />;
const PRODUCT = ["#e8322b", "#ffd23a", "#2f6fd6", "#3fae3a", "#ff8a1a", "#8b5cf6", "#ff5fa2", "#26c6a0"];

/** a shelf unit filled with product boxes; `fill` 0..1 empties it from the right */
const Shelf: React.FC<{ pos: V3; rotY: number; len: number; seed: number; fill?: number; colors?: string[] }> = ({ pos, rotY, len, seed, fill = 1, colors = PRODUCT }) => {
  const rnd = mulberry32(seed);
  const items: { x: number; y: number; w: number; h: number; c: string }[] = [];
  for (const y of [0.32, 0.92, 1.52]) {
    let x = -len / 2 + 0.08;
    while (x < len / 2 - 0.2) { const w = 0.16 + rnd() * 0.16, h = 0.22 + rnd() * 0.22; items.push({ x: x + w / 2, y, w, h, c: colors[Math.floor(rnd() * colors.length)] }); x += w + 0.03; }
  }
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.05, -0.32]} castShadow receiveShadow><boxGeometry args={[len, 2.1, 0.06]} /><M c="#f3f5f7" r={0.5} /></mesh>
      {[0.3, 0.9, 1.5, 2.08].map((y) => <mesh key={y} position={[0, y - 0.02, 0]} castShadow receiveShadow><boxGeometry args={[len, 0.05, 0.66]} /><M c="#dfe3e8" m={0.3} r={0.4} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[s * len / 2, 1.05, 0]}><boxGeometry args={[0.06, 2.1, 0.66]} /><M c="#c9ced6" m={0.3} r={0.4} /></mesh>)}
      {items.filter((it) => (it.x + len / 2) / len <= fill + 1e-3).map((it, i) => (
        <mesh key={i} position={[it.x, it.y + it.h / 2, 0.06]} castShadow><boxGeometry args={[it.w, it.h, 0.4]} /><M c={it.c} r={0.45} /></mesh>
      ))}
    </group>
  );
};

/** sunny parking lot with the supermarket */
const Exterior: React.FC<{ w: WorldState }> = ({ w }) => {
  const geo = useMemo(() => ({
    house: rbox(6, 4.2, 5, 0.12), roof: new THREE.CylinderGeometry(3.3, 3.3, 6.4, 3, 1), puff: new THREE.SphereGeometry(1, 18, 12),
    line: rbox(0.12, 0.02, 3.2, 0.01), trunk: new THREE.CylinderGeometry(0.22, 0.3, 2.4, 10), store: rbox(24, 6.5, 8, 0.15),
  }), []);
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const sign = useText("SUPERMARKET", 1536, 256, board(["SUPERMARKET"], "#ffffff", "#d8262f", "", 0.7));
  const sale = useText("SALE", 512, 512, board(["SALE", "50%"], "#ffd23a", "#d8262f", "#d8262f", 0.4));
  const open = useText(w.openSign, 384, 192, board([w.openSign], w.openSign === "OPEN" ? "#3fae3a" : "#d8262f", "#ffffff", "#ffffff", 0.55));
  const rnd = mulberry32(5);
  const clouds = Array.from({ length: 9 }, (_, i) => ({ p: [-60 + i * 16 + rnd() * 8, 26 + rnd() * 16, -70 - rnd() * 40] as V3, s: 3 + rnd() * 3 }));
  const d = w.doors * 1.15;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><M c="#73cf4f" r={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow><planeGeometry args={[34, 16]} /><M c="#7d8591" r={0.9} /></mesh>
      <mesh position={[0, 0.06, -6.6]} receiveShadow><boxGeometry args={[26, 0.12, 2.6]} /><M c="#d8dde3" r={0.85} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} geometry={geo.line} position={[-12 + i * 3, 0.02, 3.2]}><M c="#ffffff" /></mesh>)}
      {/* the store */}
      <group position={[0, 0, -12]}>
        <mesh geometry={geo.store} position={[0, 3.25, 0]} castShadow receiveShadow><M c="#f4f1ea" r={0.8} /></mesh>
        <mesh position={[0, 5.6, 4.02]}><boxGeometry args={[24.1, 1.7, 0.1]} /><M c="#2f9e5b" r={0.6} /></mesh>
        <mesh position={[0, 5.6, 4.1]}><planeGeometry args={[11, 1.45]} /><meshStandardMaterial map={sign} roughness={0.5} /></mesh>
        {[-1, 1].flatMap((s) => [5.4, 8.7].map((x) => (
          <group key={`${s}${x}`} position={[s * x, 0, 4.02]}>
            <mesh position={[0, 2.0, 0]}><boxGeometry args={[2.8, 2.6, 0.08]} /><M c="#bfe6ff" e="#9fd4ff" ei={0.25} r={0.15} /></mesh>
            <mesh position={[0, 3.55, 0.35]} rotation={[0.5, 0, 0]} castShadow><boxGeometry args={[3.1, 0.08, 0.9]} /><M c={x < 6 ? "#2f9e5b" : "#ffffff"} r={0.6} /></mesh>
            {x < 6 && <mesh position={[0, 2.0, 0.05]}><planeGeometry args={[1.2, 1.2]} /><meshStandardMaterial map={sale} roughness={0.6} /></mesh>}
          </group>
        )))}
        {/* sliding glass doors with a warm shop interior behind */}
        <mesh position={[0, 1.4, 3.7]}><planeGeometry args={[2.6, 2.8]} /><meshBasicMaterial color="#fff1d0" /></mesh>
        <mesh position={[0, 2.95, 4.03]}><boxGeometry args={[2.9, 0.25, 0.12]} /><M c="#9aa0a8" m={0.6} r={0.3} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * (0.6 + d), 1.4, 4.05]}><boxGeometry args={[1.18, 2.8, 0.05]} /><M c="#cfeeff" m={0.2} r={0.08} o={0.55} /></mesh>)}
        <mesh position={[-0.6 - d, 1.7, 4.09]}><planeGeometry args={[0.6, 0.3]} /><meshStandardMaterial map={open} roughness={0.5} /></mesh>
      </group>
      {/* shopping carts */}
      {[[-3.2, -5.6, 0.2], [-4.4, -5.7, -0.1], [4.0, -5.4, 0.4]].map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow><boxGeometry args={[0.7, 0.5, 1.0]} /><M c="#c9ced6" m={0.6} r={0.3} o={0.85} /></mesh>
          <mesh position={[0, 1.05, 0.55]}><boxGeometry args={[0.72, 0.05, 0.05]} /><M c="#d8262f" /></mesh>
          {[-0.28, 0.28].flatMap((wx) => [-0.4, 0.4].map((wz) => <mesh key={`${wx}${wz}`} position={[wx, 0.1, wz]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.08, 0.08, 0.05, 12]} /><M c="#1d1d22" /></mesh>))}
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[0.06, 0.4, 0.9]} /><M c="#9aa0a8" m={0.6} /></mesh>
        </group>
      ))}
      {[{ x: -26, c: "#ffb3c7", r: "#d9485f" }, { x: -18, c: "#9fd8ff", r: "#2f6fd6" }, { x: 18, c: "#b9f2a1", r: "#3e8f4a" }, { x: 26, c: "#d9b8ff", r: "#7a4fd1" }].map((h, i) => (
        <group key={i} position={[h.x, 0, -10]}>
          <mesh geometry={geo.house} position={[0, 2.1, 0]} castShadow receiveShadow><M c={h.c} r={0.7} /></mesh>
          <mesh geometry={geo.roof} position={[0, 5.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.62]} castShadow><meshStandardMaterial color={h.r} roughness={0.6} flatShading /></mesh>
        </group>
      ))}
      {[-14, 14, -22, 22].map((x, i) => (
        <group key={i} position={[x, 0, -4 - (i % 2) * 1.5]}>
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

/** inside the store: checkout, the chips shelf, two aisles, the manager's desk */
const Store: React.FC<{ w: WorldState }> = ({ w }) => {
  const floor = useText("sfloor", 256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#f6f3ea" : "#e3ddd0"; g.fillRect(x * 64, y * 64, 64, 64); } }, [10, 10]);
  const chipsSign = useText("CHIPS", 512, 160, board(["CHIPS"], "#d8262f", "#ffffff", "", 0.6));
  const eggsSign = useText("EGGS", 512, 200, board(["EGGS:", "SOLD OUT"], "#ffd23a", "#1d1714", "#1d1714", 0.4));
  const plate = useText("MANAGER", 512, 128, board(["MANAGER"], "#1d1714", "#ffd23a", "", 0.6));
  const poster = useText("EOTM", 512, 640, (g) => {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 512, 640); g.strokeStyle = "#c9a23a"; g.lineWidth = 26; g.strokeRect(13, 13, 486, 614);
    g.fillStyle = "#1d1714"; g.textAlign = "center"; g.font = "900 56px Inter"; g.fillText("EMPLOYEE", 256, 110); g.fillText("OF THE MONTH", 256, 172);
    g.fillStyle = "#e9ecef"; g.fillRect(126, 220, 260, 250);
    g.fillStyle = "#9aa0a8"; g.font = "900 130px Inter"; g.fillText("?", 256, 400);
    g.fillStyle = "#d8262f"; g.font = "900 64px Inter"; g.fillText("NOBODY", 256, 560);
  });
  const d = w.innerDoors * 1.0;
  const rnd = mulberry32(17);
  const bags = Array.from({ length: 22 }, () => ({ x: -3.1 + rnd() * 2.4, z: 0.9 + rnd() * 1.35, r: rnd() * 6.28, t: rnd() * 1.2, c: rnd() > 0.35 ? "#e8322b" : "#ffd23a" }));
  return (
    <group position={[SX, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial map={floor} roughness={0.3} /></mesh>
      {/* walls */}
      <mesh position={[0, 1.8, -6.05]}><boxGeometry args={[12.2, 3.6, 0.1]} /><M c="#dff3ea" r={0.85} /></mesh>
      <mesh position={[-6.05, 1.8, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[12.2, 3.6, 0.1]} /><M c="#dff3ea" r={0.85} /></mesh>
      <mesh position={[6.05, 1.8, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[12.2, 3.6, 0.1]} /><M c="#dff3ea" r={0.85} /></mesh>
      <mesh position={[-2.25, 1.8, 6.05]}><boxGeometry args={[7.5, 3.6, 0.1]} /><M c="#dff3ea" r={0.85} /></mesh>
      <mesh position={[4.35, 1.8, 6.05]}><boxGeometry args={[3.3, 3.6, 0.1]} /><M c="#dff3ea" r={0.85} /></mesh>
      <mesh position={[1.5, 3.2, 6.05]}><boxGeometry args={[2.2, 0.8, 0.1]} /><M c="#dff3ea" r={0.85} /></mesh>
      {[-6.0, 6.0].map((z) => <mesh key={z} position={[0, 3.0, z + (z < 0 ? 0.06 : -0.06)]}><boxGeometry args={[12, 0.25, 0.02]} /><M c="#2f9e5b" /></mesh>)}
      {/* bright car park behind the entrance + sliding glass doors */}
      <mesh position={[1.5, 1.4, 6.6]}><planeGeometry args={[2.2, 2.8]} /><meshBasicMaterial color="#eaf6ff" /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[1.5 + s * (0.5 + d), 1.4, 6.0]}><boxGeometry args={[1.0, 2.8, 0.05]} /><M c="#cfeeff" m={0.2} r={0.08} o={0.5} /></mesh>)}
      {/* checkout counter */}
      <group position={[-2, 0, 2.6]}>
        <mesh position={[0, 0.47, 0]} castShadow receiveShadow><boxGeometry args={[2.6, 0.94, 0.8]} /><M c="#2f9e5b" r={0.5} /></mesh>
        <mesh position={[0, 0.96, 0]}><boxGeometry args={[2.7, 0.05, 0.88]} /><M c="#eef1f4" r={0.3} /></mesh>
        <mesh position={[0.75, 0.99, 0]}><boxGeometry args={[1.0, 0.02, 0.6]} /><M c="#1d1d22" r={0.6} /></mesh>
        <mesh position={[-0.15, 0.995, 0]}><boxGeometry args={[0.32, 0.01, 0.32]} /><M c="#2a2a30" e="#ff2a2a" ei={0.6} r={0.1} /></mesh>
        <group position={[-0.95, 0.99, -0.05]}>
          <mesh position={[0, 0.15, 0]} castShadow><boxGeometry args={[0.5, 0.3, 0.45]} /><M c="#3b3b46" r={0.4} /></mesh>
          <mesh position={[0, 0.42, -0.05]} rotation={[-0.35, 0, 0]} castShadow><boxGeometry args={[0.42, 0.28, 0.05]} /><M c="#1d1d22" /></mesh>
          <mesh position={[0, 0.42, -0.02]} rotation={[-0.35, 0, 0]}><planeGeometry args={[0.36, 0.22]} /><M c="#6fd3ff" e="#6fd3ff" ei={0.5} /></mesh>
        </group>
        {w.beltItems && [0.45, 0.8, 1.1].map((x, i) => <mesh key={x} position={[x, 1.1, 0.05 * i]} castShadow><boxGeometry args={[0.22, 0.22 + 0.06 * i, 0.18]} /><M c={PRODUCT[i * 2]} r={0.45} /></mesh>)}
      </group>
      {/* chips shelf behind the till */}
      <Shelf pos={[-2.0, 0, 0.05]} rotY={0} len={2.6} seed={3} fill={w.stock} colors={["#e8322b", "#ffd23a", "#e8322b"]} />
      <mesh position={[-2.0, 2.45, -0.25]}><planeGeometry args={[1.4, 0.44]} /><meshStandardMaterial map={chipsSign} roughness={0.5} /></mesh>
      {/* aisles */}
      <Shelf pos={[1.1, 0, -2.3]} rotY={-Math.PI / 2} len={5.4} seed={7} />
      <Shelf pos={[3.7, 0, -2.3]} rotY={Math.PI / 2} len={5.4} seed={11} />
      <Shelf pos={[0.62, 0, -2.3]} rotY={Math.PI / 2} len={5.4} seed={13} />
      <Shelf pos={[5.6, 0, -2.3]} rotY={-Math.PI / 2} len={5.4} seed={19} />
      <mesh position={[2.4, 3.0, 0.2]}><boxGeometry args={[0.02, 0.6, 0.02]} /><M c="#9aa0a8" /></mesh>
      <mesh position={[2.4, 2.6, 0.2]}><planeGeometry args={[1.5, 0.58]} /><meshStandardMaterial map={eggsSign} roughness={0.5} side={THREE.DoubleSide} /></mesh>
      {/* manager's desk */}
      <group position={[-4.3, 0, -3.3]}>
        <mesh position={[0, 0.39, 0]} castShadow receiveShadow><boxGeometry args={[1.9, 0.78, 0.9]} /><M c="#8a5a2e" r={0.6} /></mesh>
        <mesh position={[0, 0.8, 0]}><boxGeometry args={[2.0, 0.05, 1.0]} /><M c="#a86f3c" r={0.5} /></mesh>
        <mesh position={[0, 0.55, 0.47]}><planeGeometry args={[1.1, 0.28]} /><meshStandardMaterial map={plate} roughness={0.4} /></mesh>
        <mesh position={[0.6, 0.86, -0.1]} rotation={[0, -0.3, 0]}><boxGeometry args={[0.28, 0.06, 0.36]} /><M c="#ffffff" /></mesh>
        <mesh position={[-0.6, 0.92, -0.15]}><cylinderGeometry args={[0.06, 0.05, 0.16, 14]} /><M c="#ffffff" /></mesh>
      </group>
      <mesh position={[-4.3, 2.1, -5.98]}><planeGeometry args={[1.1, 1.38]} /><meshStandardMaterial map={poster} roughness={0.5} /></mesh>
      {/* the stock, eaten: empty bags all round the till */}
      {w.bags && [[-2.6, 2.5, 0.4], [-1.9, 2.75, 1.9], [-1.4, 2.45, 3.1]].map(([x, z, r], i) => <mesh key={`c${i}`} position={[x, 1.01, z]} rotation={[-Math.PI / 2, 0, r]}><boxGeometry args={[0.24, 0.3, 0.04]} /><M c={i === 1 ? "#ffd23a" : "#e8322b"} r={0.35} /></mesh>)}
      {w.bags && bags.map((b, i) => (
        <mesh key={i} position={[b.x, 0.04, b.z]} rotation={[-Math.PI / 2 + 0.25 * Math.sin(b.t * 5), 0, b.r]} castShadow>
          <boxGeometry args={[0.24, 0.3, 0.04]} /><M c={b.c} r={0.35} />
        </mesh>
      ))}
    </group>
  );
};

/** a blocky chicken (the egg department) */
const Chicken: React.FC<{ w: WorldState }> = ({ w }) => {
  const c = w.chicken;
  if (c.k <= 0) return null;
  const s = Math.min(1, c.k * 1.3);
  return (
    <group position={c.pos} rotation={[0, c.rotY, 0]} scale={[s, s, s]}>
      <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.36, 0.32, 0.46]} /><M c="#ffffff" r={0.7} /></mesh>
      <mesh position={[0, 0.38, -0.24]} rotation={[0.5, 0, 0]} castShadow><boxGeometry args={[0.3, 0.2, 0.12]} /><M c="#f2f2f2" r={0.7} /></mesh>
      <group position={[0, 0.52, 0.18]} rotation={[c.peck, c.look, 0]}>
        <mesh castShadow><boxGeometry args={[0.22, 0.26, 0.22]} /><M c="#ffffff" r={0.7} /></mesh>
        <mesh position={[0, 0.16, 0]}><boxGeometry args={[0.06, 0.1, 0.16]} /><M c="#e8322b" /></mesh>
        <mesh position={[0, -0.02, 0.14]}><boxGeometry args={[0.08, 0.05, 0.08]} /><M c="#ff9f1a" /></mesh>
        <mesh position={[0, -0.09, 0.12]}><boxGeometry args={[0.04, 0.07, 0.03]} /><M c="#e8322b" /></mesh>
        {[-1, 1].map((x) => <mesh key={x} position={[x * 0.07, 0.04, 0.112]} scale={[1, c.blink ? 0.15 : 1, 1]}><boxGeometry args={[0.035, 0.05, 0.01]} /><M c="#111" /></mesh>)}
      </group>
      {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.07, 0]}><boxGeometry args={[0.03, 0.14, 0.03]} /><M c="#ff9f1a" /></mesh>)}
    </group>
  );
};

const Confetti: React.FC<{ at: V3; k: number }> = ({ at, k }) => {
  if (k <= 0) return null;
  const rnd = mulberry32(3);
  const cols = ["#ff5fa2", "#ffd23a", "#2f6fd6", "#3fae3a", "#ff6a2b", "#8b5cf6"];
  return <group position={at}>{Array.from({ length: 70 }, (_, i) => {
    const x = (rnd() - 0.5) * 3.2, z = (rnd() - 0.5) * 2.4, sp = 0.6 + rnd() * 0.8, y = 2.8 - k * sp * 2.2 + rnd() * 0.6;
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
  const c: V3 = w.region === "store" ? [SX, 0, 0] : [0, 0, 0];
  const ext = w.region === "ext";
  return (
    <>
      <CameraRig s={w.cam} />
      <Sky />
      <hemisphereLight args={["#e6f2ff", ext ? "#7cc35a" : "#d8cbb0", ext ? 1.25 : 1.1]} />
      <ambientLight intensity={ext ? 0.25 : 0.45} />
      <Sun c={c} />
      <directionalLight position={[c[0] + 12, 8, c[2] + 14]} intensity={0.6} color="#ffe2c8" />
      {!ext && [[-3, 0], [3, -2], [0, 3]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[c[0] + x, 3.3, z]} intensity={11} distance={14} decay={1.4} color="#fff7ea" />)}
      <Exterior w={w} />
      <Store w={w} />
      {Object.entries(w.actors).map(([id, p]) => <Avatar key={id} p={p} look={LOOKS[p.look ?? id]} t={t} />)}
      <Chicken w={w} />
      <Confetti at={w.confetti.at} k={w.confetti.k} />
    </>
  );
};
