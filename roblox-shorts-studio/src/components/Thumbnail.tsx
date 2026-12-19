import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { World3D } from "../environments/World3D";
import { direct } from "../scenes/director";
import { loadFonts } from "./Fonts";

loadFonts();

/** Thumbnail: a real frame of the film (clone outside the window) + honest hook text. */
export const Thumbnail: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const t = 70.6;
  const w = direct(t);
  w.chat.show = 0; // keep the bubble text for the video
  w.tags.clone = 1;
  w.cam = { pos: [3.45, 2.0, 3.25], look: [4.75, 2.25, 10.4], fov: width > height ? 16 : 24, roll: 0 };
  const portrait = height > width;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: "Inter, sans-serif" }}>
      <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.6, preserveDrawingBuffer: true }}>
        <World3D w={w} t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.8) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: portrait ? "flex-start" : "center", alignItems: portrait ? "center" : "flex-start", padding: portrait ? "170px 60px" : "0 70px" }}>
        <div style={{ textAlign: portrait ? "center" : "left", fontWeight: 900, textTransform: "uppercase", lineHeight: 0.98, fontSize: portrait ? 132 : 104, color: "#fff", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", maxWidth: portrait ? 980 : 640 }}>
          ONLY <span style={{ color: "#ffd400" }}>ONE</span> RULE…
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: portrait ? "center" : "flex-start", padding: portrait ? "0 60px 260px" : "0 70px 70px" }}>
        <div style={{ background: "#c40000", color: "#fff", fontWeight: 900, fontSize: portrait ? 64 : 52, padding: "14px 30px", border: "6px solid #000", transform: "rotate(-2deg)" }}>
          WHO IS OUTSIDE?
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
