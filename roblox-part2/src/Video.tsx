import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "./components/Fonts";
import { CctvOverlay, ChatPopup, EndCard, GameMessage, Grade, InputHud, PartTag, SenderCard, Watermark } from "./components/Overlays";
import { World3D } from "./environments/World3D";
import { FPS, HEIGHT, WIDTH } from "./lib/time";
import { direct } from "./scenes/director";
import { Subtitles } from "./subtitles/Subtitles";

loadFonts();

export type VideoProps = { audio: boolean; subtitles: boolean; quality: "high" | "draft" };

export const OneRulePart2Video: React.FC<VideoProps> = ({ audio, subtitles, quality }) => {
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
      <CctvOverlay t={t} on={w.cctv} />
      <PartTag t={t} />
      <InputHud t={t} k={w.input} />
      <ChatPopup t={t} />
      <SenderCard t={t} />
      <GameMessage t={t} />
      <Grade t={t} frame={frame} />
      <Watermark t={t} />
      <EndCard t={t} />
      {subtitles && t < 59.35 && <Subtitles t={t} />}
      {audio && <Audio src={staticFile("audio/final_mix.wav")} />}
    </AbsoluteFill>
  );
};
