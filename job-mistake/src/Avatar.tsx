import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { V3 } from "./lib/time";

/** Bright blocky avatar: bevelled blocks, sculpted hair, painted face with eyelids (original designs). */
export const U = 0.42; // one block unit in metres → avatar ≈ 2.2 m tall

export type Face = {
  eyeOpen: number; // 0 closed … 1 open … 1.3 wide
  lid: number; // 0 no upper lid … 0.6 half-lidded deadpan
  brow: number; // −1 down … 1 raised
  browTilt: number; // + worried / − cross
  mouth: "smile" | "grin" | "flat" | "o" | "open" | "smirk";
  mouthOpen: number;
  pupilX: number; pupilY: number;
  blush: number;
  squint?: boolean; // ^ ^ closed happy/sneezing eyes
};
export type Look = {
  skin: string; shirt: string; sleeve?: string; graphic?: "bolt" | "heart" | "none" | "letter" | "tie" | "boss" | "staff";
  pants: string; shoes: string; sole?: string;
  hair: "curly" | "tufts" | "cap" | "ponytail" | "bun" | "afro" | "spiky" | "neat"; hairColor: string;
  capColor?: string; mustache?: boolean; glasses?: boolean; lashes?: boolean; bag?: boolean;
};
export type Pose = {
  visible: boolean; pos: V3; rotY: number; lean: number; bob: number;
  armL: [number, number]; armR: [number, number]; legL: number; legR: number;
  headYaw: number; headPitch: number; headRoll: number; face: Face;
  propR?: Prop; propL?: Prop; shades?: number; badge?: boolean; look?: string;
};
export type Prop = "chips" | "mop" | "clipboard" | "trophy" | "pencil" | "phone" | "eggs" | null;

export const neutralFace = (): Face => ({ eyeOpen: 1, lid: 0.18, brow: 0, browTilt: 0, mouth: "smile", mouthOpen: 0, pupilX: 0, pupilY: 0, blush: 0.35 });
export const pose = (p: Partial<Pose> = {}): Pose => ({
  visible: true, pos: [0, 0, 0], rotY: 0, lean: 0, bob: 0, armL: [0, 0], armR: [0, 0], legL: 0, legR: 0,
  headYaw: 0, headPitch: 0, headRoll: 0, face: neutralFace(), ...p,
});

const geoCache = new Map<string, THREE.BufferGeometry>();
const rb = (w: number, h: number, d: number, r = 0.06) => {
  const k = `${w}|${h}|${d}|${r}`;
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 4, r));
  return geoCache.get(k)!;
};
const sphere = new THREE.SphereGeometry(1, 20, 14);

const Mat: React.FC<{ c: string; r?: number }> = ({ c, r = 0.55 }) => <meshStandardMaterial color={c} roughness={r} metalness={0} />;
const Block: React.FC<{ g: THREE.BufferGeometry; c: string; p?: V3; rot?: V3; s?: V3; r?: number }> = ({ g, c, p = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1], r }) => (
  <mesh geometry={g} position={p} rotation={rot} scale={s} castShadow receiveShadow><Mat c={c} r={r} /></mesh>
);

/** draws the face on a transparent canvas (front of the head) */
const drawFace = (g: CanvasRenderingContext2D, f: Face, look: Look) => {
  const W = 256;
  g.clearRect(0, 0, W, W);
  const eyeY = 118, eyeDX = 46;
  if (f.blush > 0) {
    g.fillStyle = `rgba(255,105,120,${0.32 * f.blush})`;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 74, 160, 22, 12, 0, 0, Math.PI * 2); g.fill(); }
  }
  for (const s of [-1, 1]) {
    const x = 128 + s * eyeDX;
    if (f.squint || f.eyeOpen < 0.12) {
      // closed: ^ ^ for squint, ‿ for sleepy
      g.strokeStyle = "#1d1714"; g.lineWidth = 7; g.lineCap = "round";
      g.beginPath();
      if (f.squint) { g.moveTo(x - 16, eyeY + 6); g.lineTo(x, eyeY - 8); g.lineTo(x + 16, eyeY + 6); }
      else g.arc(x, eyeY - 4, 15, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
    } else {
      const h = 21 * f.eyeOpen, wE = 13 + 2 * (f.eyeOpen - 1);
      g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, eyeY, wE + 6, h + 5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#1d1714"; g.beginPath(); g.ellipse(x + f.pupilX * 6, eyeY + f.pupilY * 6, wE, h, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x + f.pupilX * 6 - 4, eyeY + f.pupilY * 6 - h * 0.45, 4.5, 6, 0, 0, Math.PI * 2); g.fill();
      if (f.lid > 0.02) {
        // upper eyelid: skin over the top of the eye + a dark lid line
        const top = eyeY - h - 6, lidY = top + (2 * h + 10) * f.lid;
        g.fillStyle = look.skin; g.fillRect(x - wE - 9, top - 4, 2 * wE + 18, lidY - top + 4);
        g.strokeStyle = "#1d1714"; g.lineWidth = 5; g.lineCap = "round";
        g.beginPath(); g.moveTo(x - wE - 7, lidY + 1 + s * 1.5); g.quadraticCurveTo(x, lidY - 3, x + wE + 7, lidY + 1 - s * 1.5); g.stroke();
      }
      if (look.lashes) { g.strokeStyle = "#1d1714"; g.lineWidth = 4; g.beginPath(); g.moveTo(x + s * (wE + 2), eyeY - h + 4); g.lineTo(x + s * (wE + 12), eyeY - h - 4); g.stroke(); }
    }
    // brows
    g.save(); g.translate(x, eyeY - 44 - f.brow * 10); g.rotate(s * f.browTilt * 0.35);
    g.fillStyle = look.hair === "tufts" ? "#e9e6e0" : look.hairColor === "#f2efe9" ? "#bdb6aa" : "#2a1d17";
    g.beginPath(); g.roundRect(-22, -6, 44, 12, 6); g.fill(); g.restore();
  }
  if (look.glasses) {
    g.strokeStyle = "#2b2b33"; g.lineWidth = 6;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * eyeDX, eyeY, 30, 27, 0, 0, Math.PI * 2); g.stroke(); }
    g.beginPath(); g.moveTo(128 - eyeDX + 30, eyeY - 4); g.lineTo(128 + eyeDX - 30, eyeY - 4); g.stroke();
  }
  // mouth
  const my = 188;
  g.strokeStyle = "#1d1714"; g.fillStyle = "#4a1f22"; g.lineWidth = 7; g.lineCap = "round";
  const o = f.mouthOpen;
  if (f.mouth === "o" || f.mouth === "open") {
    const rw = f.mouth === "o" ? 10 + 8 * o : 24 + 10 * o, rh = 9 + 22 * o;
    g.beginPath(); g.ellipse(128, my + 2, rw, rh, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    if (f.mouth === "open") { g.fillStyle = "#e86d7a"; g.beginPath(); g.ellipse(128, my + rh * 0.55, rw * 0.6, rh * 0.35, 0, 0, Math.PI * 2); g.fill(); }
  } else if (f.mouth === "grin") {
    g.beginPath(); g.moveTo(96, my - 8); g.quadraticCurveTo(128, my + 34 + 10 * o, 160, my - 8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fff"; g.fillRect(104, my - 6, 48, 9);
  } else if (f.mouth === "smile") {
    g.beginPath(); g.moveTo(104, my - 4); g.quadraticCurveTo(128, my + 16, 152, my - 4); g.stroke();
  } else if (f.mouth === "smirk") {
    g.beginPath(); g.moveTo(108, my + 2); g.quadraticCurveTo(136, my + 8, 154, my - 8); g.stroke();
  } else {
    g.beginPath(); g.moveTo(112, my + 2); g.lineTo(144, my + 2); g.stroke();
  }
};

const drawGraphic = (g: CanvasRenderingContext2D, kind: Look["graphic"]) => {
  g.clearRect(0, 0, 256, 256);
  if (kind === "bolt") {
    g.fillStyle = "#ffe23a"; g.strokeStyle = "#1d1714"; g.lineWidth = 8; g.lineJoin = "round";
    g.beginPath(); g.moveTo(146, 30); g.lineTo(80, 140); g.lineTo(124, 140); g.lineTo(104, 228); g.lineTo(180, 104); g.lineTo(134, 104); g.closePath(); g.fill(); g.stroke();
  } else if (kind === "heart") {
    g.fillStyle = "#ff4f7b"; g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(20, 130, 70, 40, 128, 92); g.bezierCurveTo(186, 40, 236, 130, 128, 210); g.fill();
  } else if (kind === "tie") {
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(78, 0); g.lineTo(128, 120); g.lineTo(178, 0); g.fill();
    g.fillStyle = "#d8262f"; g.beginPath(); g.moveTo(116, 8); g.lineTo(140, 8); g.lineTo(134, 30); g.lineTo(146, 150); g.lineTo(128, 176); g.lineTo(110, 150); g.lineTo(122, 30); g.closePath(); g.fill();
  } else if (kind === "boss" || kind === "staff") {
    // shop uniform: name tag + little apple logo
    g.fillStyle = "#ffffff"; g.fillRect(120, 30, 124, 64); g.strokeStyle = "#1d1714"; g.lineWidth = 6; g.strokeRect(120, 30, 124, 64);
    g.fillStyle = kind === "boss" ? "#d8262f" : "#2457c5"; g.font = "900 40px Inter"; g.textAlign = "center"; g.fillText(kind === "boss" ? "BOSS" : "NEW", 182, 77);
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(70, 150, 40, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e8322b"; g.beginPath(); g.arc(70, 156, 26, 0, Math.PI * 2); g.fill(); g.fillStyle = "#3fae3a"; g.fillRect(70, 116, 14, 16);
  } else if (kind === "letter") {
    g.fillStyle = "#ffffff"; g.fillRect(50, 70, 156, 104); g.strokeStyle = "#d33"; g.lineWidth = 8; g.strokeRect(50, 70, 156, 104);
    g.beginPath(); g.moveTo(50, 70); g.lineTo(128, 130); g.lineTo(206, 70); g.stroke();
  }
};

const useCanvas = (draw: (g: CanvasRenderingContext2D) => void, deps: unknown[]) => {
  const res = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    return { g: c.getContext("2d")!, tex };
  }, []);
  useEffect(() => () => res.tex.dispose(), [res]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useMemo(() => { draw(res.g); res.tex.needsUpdate = true; }, deps);
  return res.tex;
};

const Hair: React.FC<{ look: Look; t: number }> = ({ look, t }) => {
  const c = look.hairColor, H = 1.25 * U;
  const top = H / 2;
  switch (look.hair) {
    case "curly": {
      const curls: V3[] = [];
      for (let i = 0; i < 7; i++) curls.push([(-0.5 + i / 6) * H * 1.02, top + 0.02 + 0.03 * Math.sin(i * 2.1), 0.02 + 0.06 * Math.cos(i)]);
      for (let i = 0; i < 5; i++) curls.push([(-0.4 + i / 5) * H, top - 0.02, -H * 0.38]);
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) curls.push([s * H * 0.53, top - 0.07 - i * 0.07, -0.08 + i * 0.03]);
      return (<group>
        <Block g={rb(H * 1.06, H * 0.32, H * 1.06, 0.07)} c={c} p={[0, top - 0.02, -0.01]} />
        {curls.map((p, i) => <mesh key={i} geometry={sphere} position={p} scale={[0.085, 0.085, 0.085]} castShadow><Mat c={c} r={0.7} /></mesh>)}
        <Block g={rb(H * 0.9, H * 0.16, 0.1, 0.04)} c={c} p={[0.03, top - 0.09, H / 2 + 0.01]} rot={[0.25, 0, -0.08]} />
      </group>);
    }
    case "spiky": return (<group>
      <Block g={rb(H * 1.06, H * 0.3, H * 1.06, 0.07)} c={c} p={[0, top, 0]} />
      {[-0.32, -0.12, 0.08, 0.28].map((x, i) => <Block key={i} g={rb(0.13, 0.26, 0.16, 0.04)} c={c} p={[x * H * 1.6, top + 0.15, 0.04 - i * 0.03]} rot={[-0.3, 0, -x * 1.2]} />)}
    </group>);
    case "tufts": return (<group>
      {[-1, 1].map((s) => <Block key={s} g={rb(0.12, 0.2, H * 0.8, 0.05)} c={c} p={[s * H * 0.53, top - 0.18, -0.06]} />)}
      <Block g={rb(H * 0.95, 0.16, 0.12, 0.05)} c={c} p={[0, top - 0.2, -H * 0.52]} />
      {look.mustache && <Block g={rb(0.3, 0.075, 0.07, 0.03)} c={c} p={[0, -0.075, H / 2 + 0.03]} rot={[0, 0, 0]} />}
    </group>);
    case "cap": return (<group>
      {[-1, 1].map((s) => <Block key={s} g={rb(0.1, 0.16, H * 0.7, 0.04)} c={c} p={[s * H * 0.52, top - 0.16, -0.08]} />)}
      <Block g={rb(H * 1.08, H * 0.36, H * 1.08, 0.08)} c={look.capColor ?? "#2457c5"} p={[0, top + 0.02, 0]} />
      <Block g={rb(H * 0.95, 0.04, 0.24, 0.02)} c={look.capColor ?? "#2457c5"} p={[0, top - 0.06, H / 2 + 0.09]} rot={[0.12, 0, 0]} />
      <Block g={rb(0.16, 0.1, 0.02, 0.01)} c="#ffd34a" p={[0, top + 0.06, H / 2 + 0.065]} />
    </group>);
    case "ponytail": return (<group>
      <Block g={rb(H * 1.06, H * 0.34, H * 1.06, 0.08)} c={c} p={[0, top, -0.01]} />
      <Block g={rb(H * 1.0, H * 0.6, 0.12, 0.05)} c={c} p={[0, top - 0.2, -H * 0.52]} />
      <Block g={rb(0.16, 0.42, 0.16, 0.07)} c={c} p={[0, top - 0.15 + 0.03 * Math.sin(t * 7), -H * 0.66]} rot={[0.5, 0, 0]} />
    </group>);
    case "bun": return (<group>
      <Block g={rb(H * 1.06, H * 0.32, H * 1.06, 0.08)} c={c} p={[0, top, -0.01]} />
      <mesh geometry={sphere} position={[0, top + 0.17, -0.04]} scale={[0.16, 0.14, 0.16]} castShadow><Mat c={c} r={0.7} /></mesh>
    </group>);
    case "neat": return (<group>
      <Block g={rb(H * 1.06, H * 0.3, H * 1.06, 0.08)} c={c} p={[0, top, -0.01]} />
      <Block g={rb(H * 0.62, 0.1, 0.1, 0.04)} c={c} p={[H * 0.2, top - 0.08, H / 2 + 0.01]} rot={[0.2, 0, -0.18]} />
      {[-1, 1].map((s) => <Block key={s} g={rb(0.08, 0.14, H * 0.7, 0.03)} c={c} p={[s * H * 0.52, top - 0.12, -0.06]} />)}
    </group>);
    case "afro": return <mesh geometry={sphere} position={[0, top - 0.02, -0.04]} scale={[H * 0.72, H * 0.6, H * 0.7]} castShadow><Mat c={c} r={0.85} /></mesh>;
  }
};

const PropMesh: React.FC<{ kind: NonNullable<Prop>; chipsTex: THREE.Texture }> = ({ kind, chipsTex }) => {
  switch (kind) {
    case "chips": return (<group rotation={[-0.3, 0, 0]}>
      <mesh geometry={rb(0.26, 0.34, 0.1, 0.04)} castShadow><meshStandardMaterial color="#e8322b" roughness={0.35} /></mesh>
      <mesh position={[0, 0, 0.052]}><planeGeometry args={[0.24, 0.3]} /><meshStandardMaterial map={chipsTex} roughness={0.35} /></mesh>
    </group>);
    case "mop": return (<group>
      <mesh position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.025, 0.025, 1.7, 8]} /><meshStandardMaterial color="#c8a06a" /></mesh>
      <mesh position={[0, -0.85, 0.05]} castShadow><cylinderGeometry args={[0.18, 0.24, 0.22, 12]} /><meshStandardMaterial color="#e9e4d6" roughness={1} /></mesh>
    </group>);
    case "clipboard": return (<group rotation={[-1.2, 0, 0]} position={[0, 0, 0.08]}>
      <mesh castShadow><boxGeometry args={[0.3, 0.4, 0.02]} /><meshStandardMaterial color="#9a6a3a" /></mesh>
      <mesh position={[0, -0.02, 0.012]}><planeGeometry args={[0.26, 0.32]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.18, 0.02]}><boxGeometry args={[0.12, 0.04, 0.02]} /><meshStandardMaterial color="#9aa0a8" metalness={0.6} roughness={0.3} /></mesh>
    </group>);
    case "trophy": return (<group position={[0, -0.12, 0]} rotation={[Math.PI, 0, 0]}>
      <mesh position={[0, 0, 0]}><boxGeometry args={[0.2, 0.06, 0.2]} /><meshStandardMaterial color="#5a3a22" /></mesh>
      <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.03, 0.05, 0.16, 10]} /><meshStandardMaterial color="#ffc93a" metalness={0.8} roughness={0.25} /></mesh>
      <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.15, 0.07, 0.2, 16]} /><meshStandardMaterial color="#ffc93a" metalness={0.8} roughness={0.25} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.16, 0.28, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.05, 0.015, 8, 16]} /><meshStandardMaterial color="#ffc93a" metalness={0.8} roughness={0.25} /></mesh>)}
    </group>);
    case "phone": return (<group rotation={[-1.3, 0, 0]} position={[0, 0, 0.06]}>
      <mesh castShadow><boxGeometry args={[0.12, 0.22, 0.025]} /><meshStandardMaterial color="#1d1d22" roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.014]}><planeGeometry args={[0.1, 0.19]} /><meshStandardMaterial color="#6fd3ff" emissive="#6fd3ff" emissiveIntensity={0.6} /></mesh>
    </group>);
    case "eggs": return (<group rotation={[-1.4, 0, 0]} position={[0, 0, 0.1]}>
      <mesh castShadow><boxGeometry args={[0.32, 0.08, 0.16]} /><meshStandardMaterial color="#c9b79c" roughness={0.9} /></mesh>
      {[-0.1, 0, 0.1].flatMap((x) => [-0.04, 0.04].map((z) => <mesh key={`${x}${z}`} position={[x, 0.06, z]} scale={[1, 1.25, 1]}><sphereGeometry args={[0.035, 12, 8]} /><meshStandardMaterial color="#fff6e6" roughness={0.5} /></mesh>))}
    </group>);
    case "pencil": return <mesh rotation={[1.2, 0, 0]} position={[0, 0, 0.06]}><cylinderGeometry args={[0.012, 0.012, 0.22, 6]} /><meshStandardMaterial color="#ffcc2a" /></mesh>;
  }
};

export const Avatar: React.FC<{ p: Pose; look: Look; t: number }> = ({ p, look, t }) => {
  const f = p.face;
  const faceTex = useCanvas((g) => drawFace(g, f, look), [f.eyeOpen, f.lid, f.brow, f.browTilt, f.mouth, f.mouthOpen, f.pupilX, f.pupilY, f.blush, f.squint]);
  const gfxTex = useCanvas((g) => drawGraphic(g, look.graphic), [look.graphic]);
  const chipsTex = useCanvas((g) => {
    g.fillStyle = "#e8322b"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#ffd23a"; g.beginPath(); g.ellipse(128, 120, 100, 70, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#e8322b"; g.font = "900 64px Inter"; g.textAlign = "center"; g.fillText("CHIPS", 128, 142);
  }, []);
  const badgeTex = useCanvas((g) => {
    g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill(); g.lineWidth = 14; g.strokeStyle = "#b8860b"; g.stroke();
    g.fillStyle = "#1d1714"; g.font = "900 120px Inter"; g.textAlign = "center"; g.fillText("VP", 128, 170);
  }, []);
  if (!p.visible) return null;
  const T = 2 * U, L = 2 * U, H = 1.25 * U;
  const sleeve = look.sleeve ?? look.shirt;
  const limb = (side: number, a: [number, number], prop?: Prop) => (
    <group position={[side * 1.5 * U, L + T - 0.02, 0]} rotation={[a[0], 0, side * a[1]]}>
      <Block g={rb(U * 0.98, U * 0.8, U * 0.98, 0.06)} c={sleeve} p={[0, -U * 0.4, 0]} />
      <Block g={rb(U * 0.94, U * 1.2, U * 0.94, 0.06)} c={look.skin} p={[0, -U * 1.4, 0]} />
      {prop && <group position={[0, -2 * U - 0.04, 0.05]}><PropMesh kind={prop} chipsTex={chipsTex} /></group>}
    </group>
  );
  const leg = (side: number, a: number) => (
    <group position={[side * 0.5 * U, L, 0]} rotation={[a, 0, 0]}>
      <Block g={rb(U * 0.98, L - 0.1, U * 0.98, 0.05)} c={look.pants} p={[0, -(L - 0.1) / 2, 0]} />
      <Block g={rb(U * 1.02, 0.12, U * 1.16, 0.04)} c={look.shoes} p={[0, -L + 0.08, 0.03]} />
      <Block g={rb(U * 1.04, 0.05, U * 1.2, 0.02)} c={look.sole ?? "#ffffff"} p={[0, -L + 0.02, 0.03]} />
    </group>
  );
  return (
    <group position={[p.pos[0], p.pos[1] + p.bob, p.pos[2]]} rotation={[0, p.rotY, 0]}>
      <group rotation={[p.lean, 0, 0]} position={[0, 0, 0]}>
        {leg(-1, p.legL)}{leg(1, p.legR)}
        <Block g={rb(2 * U, T, U, 0.07)} c={look.shirt} p={[0, L + T / 2, 0]} />
        <Block g={rb(2 * U * 1.01, 0.07, U * 1.02, 0.02)} c="#2a2a30" p={[0, L + 0.04, 0]} />
        {look.graphic && look.graphic !== "none" && (
          <mesh position={[0, L + T * 0.55, U / 2 + 0.004]}><planeGeometry args={[U * 1.1, U * 1.1]} /><meshStandardMaterial map={gfxTex} transparent roughness={0.6} /></mesh>
        )}
        {look.bag && (<group>
          <Block g={rb(0.07, T * 1.35, 0.03, 0.01)} c="#6b4423" p={[0, L + T * 0.5, U / 2 + 0.02]} rot={[0, 0, 0.78]} />
          <Block g={rb(U * 1.1, U * 0.9, U * 0.5, 0.05)} c="#8a5a2e" p={[U * 1.25, L + 0.05, U * 0.15]} />
        </group>)}
        {limb(-1, p.armL, p.propL)}{limb(1, p.armR, p.propR)}
        {p.badge && <mesh position={[-U * 0.55, L + T * 0.8, U / 2 + 0.02]}><circleGeometry args={[0.1, 28]} /><meshStandardMaterial map={badgeTex} roughness={0.3} metalness={0.2} /></mesh>}
        <group position={[0, L + T + 0.02, 0]} rotation={[p.headPitch, p.headYaw, p.headRoll]}>
          <group position={[0, H / 2, 0]}>
            <Block g={rb(H * 1.02, H, H, 0.12)} c={look.skin} />
            <mesh position={[0, -0.01, H / 2 + 0.003]}><planeGeometry args={[H * 0.92, H * 0.92]} /><meshStandardMaterial map={faceTex} transparent roughness={0.55} /></mesh>
            <Hair look={look} t={t} />
            {look.mustache && look.hair !== "tufts" && <Block g={rb(0.28, 0.07, 0.07, 0.03)} c={look.hairColor} p={[0, -0.075, H / 2 + 0.03]} />}
            {(p.shades ?? 0) > 0.01 && <group position={[0, 0.012 + 0.3 * (1 - (p.shades ?? 0)), H / 2 + 0.03]}>
              {[-1, 1].map((s) => <Block key={s} g={rb(0.19, 0.1, 0.03, 0.025)} c="#111114" p={[s * 0.1, 0, 0]} r={0.15} />)}
              <Block g={rb(0.5, 0.025, 0.02, 0.008)} c="#111114" p={[0, 0.035, 0]} />
            </group>}
          </group>
        </group>
      </group>
    </group>
  );
};
