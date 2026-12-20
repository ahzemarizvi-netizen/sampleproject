import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { World3D } from "../environments/World3D";
import { direct } from "../scenes/director";
import { loadFonts } from "./Fonts";

loadFonts();

/** Thumbnail: a real frame of Part 4 (he presses reset and breaks into cubes; the other one, wearing his name, watches) + hook text. */
export const Thumbnail: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const t = 33.35;
  const w = direct(t);
  // the video's own wide of the reset (scene 5)
  const portrait = height > width;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: "Inter, sans-serif" }}>
      <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.6, preserveDrawingBuffer: true }}>
        <World3D w={w} t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.8) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: portrait ? "flex-start" : "center", alignItems: portrait ? "center" : "flex-start", padding: portrait ? "170px 60px" : "0 60px" }}>
        <div style={{ textAlign: portrait ? "center" : "left", fontWeight: 900, textTransform: "uppercase", lineHeight: 0.98, fontSize: portrait ? 132 : 104, color: "#fff", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", maxWidth: portrait ? 980 : 560 }}>
          I PRESSED <span style={{ color: "#00E5FF" }}>RESET</span>…
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: portrait ? "center" : "flex-end", padding: portrait ? "0 60px 260px" : "0 60px 60px" }}>
        <div style={{ background: "#8000FF", color: "#fff", fontWeight: 900, fontSize: portrait ? 64 : 52, padding: "14px 30px", border: "6px solid #000", transform: "rotate(-2deg)" }}>
          FINAL PART
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
