import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "./components/Fonts";
import { EndCard, FutureTimer, Grade, Hook, Watermark } from "./components/Overlays";
import { World3D } from "./environments/World3D";
import { FPS, HEIGHT, WIDTH } from "./lib/time";
import { direct } from "./scenes/director";
import { Subtitles } from "./subtitles/Subtitles";

loadFonts();

export type VideoProps = { audio: boolean; subtitles: boolean; quality: "high" | "draft" };

export const VyrnoxVideo: React.FC<VideoProps> = ({ audio, subtitles, quality }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const w = direct(t);
  const recap = t < 5 ? 1 - Math.min(1, Math.max(0, (t - 4.6) / 0.4)) : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: `contrast(1.06) saturate(${1.12 - 0.55 * recap}) brightness(1.03)` }}>
        <ThreeCanvas
          width={WIDTH}
          height={HEIGHT}
          dpr={quality === "draft" ? 0.5 : 1}
          shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }}
          camera={{ fov: 38, near: 0.02, far: 80, position: [0, 2, 4] }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.35, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}
        >
          <World3D w={w} t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Grade t={t} frame={frame} />
      <Hook t={t} />
      <FutureTimer t={t} />
      <Watermark t={t} />
      <EndCard t={t} />
      {subtitles && <Subtitles t={t} />}
      {audio && <Audio src={staticFile("audio/final_mix.wav")} />}
    </AbsoluteFill>
  );
};
