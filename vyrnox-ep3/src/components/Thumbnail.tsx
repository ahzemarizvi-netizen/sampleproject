import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { World3D } from "../environments/World3D";
import { direct } from "../scenes/director";
import { headPos } from "../scenes/base";
import { loadFonts } from "./Fonts";

loadFonts();

/** Thumbnail: Alex, the phone's glow, and the Static's reach a few seconds from him. */
export const Thumbnail: React.FC<{ width: number; height: number }> = ({ width, height }) => {
  const t = 37.9;
  const w = direct(t);
  const wide = width > height;
  w.future.visible = false;
  w.lights.futureGlow = 0;
  w.echo.strength = 0;
  // scared, phone up; the Static looming over his shoulder, eyes burning
  Object.assign(w.alex.face, { eyeOpen: 1.45, pupilScale: 0.55, mouth: "o", mouthOpen: 0.45, browY: 0.9, browAngle: 0.5, smile: 0, blink: 0, pupilX: -0.5, pupilY: 0 });
  w.alex.headYaw = -0.3; w.alex.headPitch = 0.05;
  w.stat.reach = 0.55; w.stat.eyes = 1.7; w.stat.headPitch = 0.3;
  w.phone.mode = "poweroff"; w.phone.val = 0;
  // poster staging: it looms right behind him, over his shoulder
  const th = w.alex.rotY;
  const F = [Math.sin(th), Math.cos(th)], S = [Math.cos(th), -Math.sin(th)];
  const ap = w.alex.pos;
  const yaw = th - (wide ? 0.45 : 0.3);
  const d = wide ? 2.9 : 2.6;
  const h = headPos(w);
  const cam: [number, number, number] = [h[0] + Math.sin(yaw) * d, h[1] + 0.15, h[2] + Math.cos(yaw) * d];
  w.stat.pos = [ap[0] - F[0] * 0.55 + S[0] * 0.75, 0, ap[2] - F[1] * 0.55 + S[1] * 0.75];
  w.stat.rotY = Math.atan2(cam[0] - w.stat.pos[0], cam[2] - w.stat.pos[2]) - 0.15;
  w.stat.reach = 0.35; w.stat.headPitch = 0.25; w.stat.headYaw = 0.2; w.stat.glitch = 0.35;
  w.alex.headYaw = 0.25;
  w.alex.face.pupilX = 0.6;
  const sh: [number, number, number] = [w.stat.pos[0], 2.6, w.stat.pos[2]];
  const k = 0.3;
  w.cam = { pos: cam, look: [h[0] * (1 - k) + sh[0] * k, h[1] * (1 - k) + sh[1] * k + (wide ? 0.12 : 0.3), h[2] * (1 - k) + sh[2] * k], fov: wide ? 32 : 40, roll: 0 };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows={{ type: THREE.PCFSoftShadowMap, enabled: true }} camera={{ fov: 38, position: [0, 2, 4] }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.5, outputColorSpace: THREE.SRGBColorSpace, preserveDrawingBuffer: true }}>
        <World3D w={w} t={t} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(4,0,12,0.8) 100%)" }} />
      <div style={{ position: "absolute", top: wide ? 26 : 190, left: wide ? 40 : 0, right: wide ? undefined : 0, textAlign: wide ? "left" : "center", fontFamily: "Inter, sans-serif", fontWeight: 900 }}>
        <div style={{ display: "inline-block", border: "4px solid #ff00d4", background: "rgba(20,0,16,0.65)", padding: wide ? "6px 18px" : "10px 26px", fontSize: wide ? 30 : 44, letterSpacing: 10, color: "#fff", marginBottom: wide ? 8 : 18, boxShadow: "0 0 30px #ff00d477" }}>FINAL EPISODE</div>
        <div style={{ fontSize: wide ? 88 : 130, color: "#fff", lineHeight: 1, WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>THE LAST</div>
        <div style={{ fontSize: wide ? 88 : 130, color: "#2ef2ff", lineHeight: 1, textShadow: "0 0 40px #2ef2ff", WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>10 SECONDS</div>
      </div>
      <div style={{ position: "absolute", bottom: wide ? 26 : 160, left: wide ? 40 : 0, right: wide ? undefined : 0, textAlign: wide ? "left" : "center", fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: wide ? 44 : 64, color: "#b26bff", letterSpacing: 10, WebkitTextStroke: "8px #000", paintOrder: "stroke fill" }}>
        VYRNØX · EPISODE 3
      </div>
    </AbsoluteFill>
  );
};
