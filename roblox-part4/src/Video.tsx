import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "./components/Fonts";
import { EndCard, Grade, PartTag, ResetDialog, ServerChat, Watermark } from "./components/Overlays";
import { World3D } from "./environments/World3D";
import { cue, FPS, HEIGHT, WIDTH } from "./lib/time";
import { direct } from "./scenes/director";
import { Subtitles } from "./subtitles/Subtitles";

loadFonts();

export type VideoProps = { audio: boolean; subtitles: boolean; quality: "high" | "draft" };

export const OneRulePart4Video: React.FC<VideoProps> = ({ audio, subtitles, quality }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const w = direct(t);
  const scale = quality === "draft" ? 0.5 : 1;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: w.cctv ? "grayscale(1) sepia(0.35) hue-rotate(70deg) saturate(1.6) contrast(1.25) brightness(1.25)" : "contrast(1.08) saturate(0.95) brightness(1.04)" }}>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          dpr={scale}
          shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }}
          camera={{ fov: 38, near: 0.05, far: 400, position: [0, 2, 10] }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.45, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}
        >
          <World3D w={w} t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <PartTag t={t} />
      <ResetDialog t={t} />
      <ServerChat t={t} />
      <Grade t={t} frame={frame} />
      <Watermark t={t} />
      <EndCard t={t} />
      {subtitles && t < cue("black") && <Subtitles t={t} />}
      {audio && <Audio src={staticFile("audio/final_mix.wav")} />}
    </AbsoluteFill>
  );
};
