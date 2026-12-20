import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { loadFonts } from "./components/Fonts";
import { direct, FREEZE, LOOP_CUT, NO_AT, YES_AT } from "./direct";
import { FPS, HEIGHT, WIDTH } from "./lib/time";
import { World } from "./World";

loadFonts();
export type VideoProps = { audio: boolean; subtitles: boolean; quality: "high" | "draft" };

const pop = (lt: number) => (lt < 0 ? 0 : lt < 0.07 ? 0.5 + (lt / 0.07) * 0.75 : lt < 0.15 ? 1.25 - ((lt - 0.07) / 0.08) * 0.25 : 1);
const Big: React.FC<{ text: string; color: string; x: string; y: number; s: number; rot: number; size?: number }> = ({ text, color, x, y, s, rot, size = 150 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s}) rotate(${rot}deg)`, fontFamily: "Inter", fontWeight: 900, fontSize: size, color,
    WebkitTextStroke: "18px #000", paintOrder: "stroke fill", textShadow: "0 10px 0 rgba(0,0,0,0.55)", whiteSpace: "nowrap" }}>{text}</div>
);

export const Proto: React.FC<VideoProps> = ({ audio, subtitles, quality }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const frozen = t >= FREEZE[0] && t < FREEZE[1];
  const w = direct(frozen ? FREEZE[0] : t);
  const fz = frozen ? Math.min(1, (t - FREEZE[0]) / 0.08) : 0;
  const zoom = frozen ? 1 + 0.06 * Math.min(1, (t - FREEZE[0]) / 1.0) : 1;
  const showYN = t >= YES_AT && t < LOOP_CUT;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, filter: `saturate(${1.18 - 1.0 * fz}) contrast(${1.04 + 0.25 * fz}) brightness(${1 - 0.62 * w.dim})` }}>
        <ThreeCanvas width={WIDTH} height={HEIGHT} dpr={quality === "draft" ? 0.5 : 1} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }}
          camera={{ fov: 45, near: 0.05, far: 400, position: [0, 2, 6] }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}>
          <World w={w} t={frozen ? FREEZE[0] : t} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.28) 100%)" }} />
      {frozen && <AbsoluteFill style={{ background: "rgba(255,40,40,0.10)" }} />}
      {frozen && <Big text="FIRED!" color="#ff3b3b" x="50%" y={HEIGHT * 0.3} s={pop(t - FREEZE[0] - 0.12)} rot={-9} size={210} />}
      {showYN && <Big text="YES" color="#3ddc68" x="24%" y={HEIGHT * 0.22} s={pop(t - YES_AT) * (1 + 0.04 * Math.sin(t * 6))} rot={-8} />}
      {showYN && t >= NO_AT && <Big text="NO" color="#ff3b3b" x="77%" y={HEIGHT * 0.22} s={pop(t - NO_AT) * (1 + 0.04 * Math.sin(t * 6 + 1))} rot={8} />}
      {subtitles && <Captions t={t} />}
      {audio && <Audio src={staticFile("audio/final_mix.wav")} />}
    </AbsoluteFill>
  );
};
