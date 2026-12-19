import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { World3D } from "../environments/World3D";
import { direct } from "../scenes/director";
import { loadFonts } from "./Fonts";

loadFonts();

/** Thumbnail: a real frame of Part 3 (the other one grinning and waving through the window, name tag "Alex") + hook text. */
export const Thumbnail: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const t = 43.3;
  const w = direct(t);
  // the video's own shot through the front window (scene 6)
  const portrait = height > width;
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: "Inter, sans-serif" }}>
      <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.6, preserveDrawingBuffer: true }}>
        <World3D w={w} t={t} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.8) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: portrait ? "flex-start" : "center", alignItems: portrait ? "center" : "flex-end", padding: portrait ? "170px 60px" : "0 60px" }}>
        <div style={{ textAlign: portrait ? "center" : "right", fontWeight: 900, textTransform: "uppercase", lineHeight: 0.98, fontSize: portrait ? 132 : 104, color: "#fff", WebkitTextStroke: "16px #000", paintOrder: "stroke fill", maxWidth: portrait ? 980 : 560 }}>
          HE LOCKED <span style={{ color: "#00E5FF" }}>ME</span> OUT…
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: portrait ? "center" : "flex-end", padding: portrait ? "0 60px 260px" : "0 60px 60px" }}>
        <div style={{ background: "#8000FF", color: "#fff", fontWeight: 900, fontSize: portrait ? 64 : 52, padding: "14px 30px", border: "6px solid #000", transform: "rotate(-2deg)" }}>
          PART 3
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
