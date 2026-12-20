import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { loadFonts } from "./components/Fonts";
import { direct } from "./direct";
import { FPS, HEIGHT, WIDTH } from "./lib/time";
import { World } from "./World";

loadFonts();
export type VideoProps = { audio: boolean; subtitles: boolean; quality: "high" | "draft" };

export const Proto: React.FC<VideoProps> = ({ audio, subtitles, quality }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const w = direct(t);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `saturate(1.18) contrast(1.04) brightness(${1 - 0.62 * w.dim})` }}>
        <ThreeCanvas width={WIDTH} height={HEIGHT} dpr={quality === "draft" ? 0.5 : 1} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }}
          camera={{ fov: 45, near: 0.05, far: 400, position: [0, 2, 6] }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}>
          <World w={w} t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.28) 100%)" }} />
      {subtitles && <Captions t={t} />}
      {audio && <Audio src={staticFile("audio/final_mix.wav")} />}
    </AbsoluteFill>
  );
};
