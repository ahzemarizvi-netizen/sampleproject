import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { loadFonts } from "./components/Fonts";
import { BX, direct } from "./direct";
import type { V3 } from "./lib/time";
import { neutralFace } from "./Avatar";
import { World } from "./World";

loadFonts();

/** Thumbnail: the video's own bathroom meeting (25 s), Milo in shades with chips and his VP badge, + hook text. */
export const Thumbnail: React.FC<{ width: number; height: number; v?: number }> = ({ width, height, v = -1 }) => {
  const t = 25.2;
  const w = direct(t);
  const portrait = height > width;
  const m = w.actors.milo;
  m.shades = 1; m.badge = true; m.propL = "chips";
  m.armL = [-2.1, 0.25]; m.armR = [-0.6, 0.35];
  m.face = { ...neutralFace(), squint: true, mouth: "grin", mouthOpen: 0.4, brow: 0.5, blush: 0.75 };
  m.headRoll = 0.06;
  const h: V3 = [m.pos[0], m.pos[1] + 2.1, m.pos[2]];
  const cams: { pos: V3; look: V3; fov: number }[] = [
    { pos: [BX + 1.35, 1.9, 2.3], look: [h[0] + 0.25, h[1] - 0.15, h[2] + 0.35], fov: portrait ? 58 : 44 },
    { pos: [BX + 1.6, 1.45, 1.6], look: [h[0], h[1] - 0.05, h[2]], fov: portrait ? 50 : 40 },
    { pos: [BX + 0.9, 2.5, 3.0], look: [h[0] + 0.6, h[1] - 0.55, h[2] - 0.1], fov: portrait ? 62 : 48 },
    { pos: [BX + 0.75, 2.2, 2.55], look: [h[0] + 0.75, h[1] - 0.45, h[2] - 0.15], fov: portrait ? 50 : 42 },
  ];
  const c = cams[v < 0 ? (portrait ? 2 : 3) : v] ?? cams[0]; // chosen: wide room shot (vertical), tighter shot (wide)
  m.headYaw = Math.max(-1.1, Math.min(1.1, Math.atan2(c.pos[0] - m.pos[0], c.pos[2] - m.pos[2]) - m.rotY));
  w.cam = { ...c, roll: 0 };
  w.shake = 0; w.dim = 0;
  const stroke = { WebkitTextStroke: portrait ? "18px #000" : "14px #000", paintOrder: "stroke fill" } as const;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: "Inter, sans-serif" }}>
      <AbsoluteFill style={{ filter: "saturate(1.25) contrast(1.06)" }}>
        <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }}
          camera={{ fov: 45, near: 0.05, far: 400, position: [0, 2, 6] }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}>
          <World w={w} t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.45) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: portrait ? "center" : "flex-start", padding: portrait ? "150px 50px" : "30px 44px" }}>
        <div style={{ textAlign: portrait ? "center" : "left", fontWeight: 900, textTransform: "uppercase", lineHeight: 0.95, color: "#fff", transform: "rotate(-3deg)", textShadow: "0 10px 0 rgba(0,0,0,0.5)", maxWidth: portrait ? 1000 : 700 }}>
          <div style={{ fontSize: portrait ? 96 : 56, ...stroke }}>It's a</div>
          <div style={{ fontSize: portrait ? 150 : 86, color: "#E8FF3A", ...stroke }}>Business<br />Meeting</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: portrait ? "center" : "flex-end", padding: portrait ? "0 50px 250px" : "0 50px 50px" }}>
        <div style={{ background: "#FF3B3B", color: "#fff", fontWeight: 900, fontSize: portrait ? 78 : 56, padding: "12px 34px", border: "7px solid #000", transform: "rotate(2deg)", textTransform: "uppercase", boxShadow: "0 10px 0 rgba(0,0,0,0.5)" }}>
          in the bathroom
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
