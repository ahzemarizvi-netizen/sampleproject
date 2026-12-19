import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { World3D } from "../environments/World3D";
import { direct } from "../scenes/director";
import { loadFonts } from "./Fonts";

loadFonts();

/** Thumbnail: the Static pressed against the cracked window. */
export const Thumbnail: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const t = 23.2;
  const w = direct(t);
  const wide = width > height;
  w.cam = wide
    ? { pos: [-1.6, 1.7, 1.6], look: [-4.6, 1.9, 1.15], fov: 30, roll: 0 }
    : { pos: [-1.1, 1.75, 1.65], look: [-4.6, 1.85, 1.15], fov: 44, roll: 0 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }} camera={{ fov: 38, position: [0, 2, 4] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}>
        <World3D w={w} t={t} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(4,0,12,0.8) 100%)" }} />
      <div style={{ position: "absolute", top: wide ? 30 : 200, left: 0, right: 0, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 900 }}>
        <div style={{ fontSize: wide ? 92 : 130, color: "#fff", lineHeight: 1, WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>IT'S MADE</div>
        <div style={{ fontSize: wide ? 92 : 130, color: "#2ef2ff", lineHeight: 1, textShadow: "0 0 40px #2ef2ff", WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>OF STATIC</div>
      </div>
      <div style={{ position: "absolute", bottom: wide ? 26 : 160, left: 0, right: 0, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: wide ? 48 : 64, color: "#b26bff", letterSpacing: 10, WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>
        EPISODE 2 · THE STATIC
      </div>
    </AbsoluteFill>
  );
};
