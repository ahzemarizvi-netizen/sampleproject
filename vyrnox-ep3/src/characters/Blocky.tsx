import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { fabric } from "../lib/textures";
import type { V3 } from "../lib/time";
import { drawFace, FACE_H, FACE_W, type Face } from "./face";

export type Pose = {
  visible: boolean;
  pos: V3;
  rotY: number;
  /** gait phase in radians (advances with distance travelled) */
  phase: number;
  /** 0 idle, ~0.5 walk, 1 run */
  gait: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  lean: number;
  armL: [number, number];
  armR: [number, number];
  breath: number;
  /** 0..1 sitting: legs swing forward (Roblox-style seat pose) */
  sit: number;
  face: Face;
};

export type Look = {
  top: string; topDark: string; pants: string; shoe: string; sole: string; hair: string; skin: string;
  hairStyle: "alex" | "mom"; hood: boolean; strings: boolean;
};

export const ALEX_LOOK: Look = { top: "#1a1a1e", topDark: "#0d0d10", pants: "#262a36", shoe: "#f3f3f0", sole: "#b8b8b4", hair: "#5b3519", skin: "#e8b98d", hairStyle: "alex", hood: true, strings: true };
export const MOM_LOOK: Look = { top: "#5b3a7a", topDark: "#3e2656", pants: "#2c3550", shoe: "#d9d2e6", sole: "#8f8a99", hair: "#3a1d12", skin: "#e2ad85", hairStyle: "mom", hood: false, strings: false };

/**
 * One shared model for Alex and the clone so proportions, clothes and textures stay identical.
 * Only the face parameters differ (the clone uses `eerie` and different expressions).
 */
export const Blocky: React.FC<{ pose: Pose; id: string; look?: Look }> = ({ pose, id, look = ALEX_LOOK }) => {
  const res = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = FACE_W;
    canvas.height = FACE_H;
    const faceTex = new THREE.CanvasTexture(canvas);
    faceTex.colorSpace = THREE.SRGBColorSpace;
    faceTex.anisotropy = 4;
    const headGeo = new RoundedBoxGeometry(0.64, 0.6, 0.6, 4, 0.1);
    const box = new THREE.BoxGeometry(1, 1, 1);
    const skin = new THREE.MeshStandardMaterial({ color: look.skin, roughness: 0.62 });
    const hoodie = new THREE.MeshStandardMaterial({ color: "#ffffff", map: fabric(look.top, `top${look.top}`), roughness: 0.92 });
    const hoodieDark = new THREE.MeshStandardMaterial({ color: look.topDark, roughness: 0.95 });
    const pants = new THREE.MeshStandardMaterial({ color: "#ffffff", map: fabric(look.pants, `pants${look.pants}`), roughness: 0.9 });
    const shoe = new THREE.MeshStandardMaterial({ color: look.shoe, roughness: 0.45 });
    const sole = new THREE.MeshStandardMaterial({ color: look.sole, roughness: 0.6 });
    const hair = new THREE.MeshStandardMaterial({ color: look.hair, roughness: 0.78 });
    const lace = new THREE.MeshStandardMaterial({ color: "#e8e8e8", roughness: 0.5 });
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, emissive: "#ffffff", emissiveMap: faceTex, emissiveIntensity: 0 });
    const faceGeo = new THREE.PlaneGeometry(0.52, 0.44);
    return { canvas, faceTex, headGeo, box, skin, hoodie, hoodieDark, pants, shoe, sole, hair, lace, faceMat, faceGeo };
  }, [look]);

  useEffect(
    () => () => {
      Object.values(res).forEach((v) => {
        if (v && typeof (v as { dispose?: () => void }).dispose === "function") (v as { dispose: () => void }).dispose();
      });
    },
    [res],
  );

  const g = res.canvas.getContext("2d")!;
  drawFace(g, pose.face);
  res.faceTex.needsUpdate = true;
  res.faceMat.emissiveIntensity = pose.face.glow * 2.5;

  const swing = Math.sin(pose.phase) * (0.25 + pose.gait * 0.85);
  const bob = Math.abs(Math.cos(pose.phase)) * pose.gait * 0.07 + Math.sin(pose.breath) * 0.006;
  const lean = pose.lean + pose.gait * 0.18;

  const B = (p: { s: V3; p: V3; m: THREE.Material; r?: V3; shadow?: boolean }) => (
    <mesh geometry={res.box} material={p.m} scale={p.s} position={p.p} rotation={p.r ?? [0, 0, 0]} castShadow={p.shadow !== false} receiveShadow />
  );

  return (
    <group name={id} visible={pose.visible} position={pose.pos} rotation={[0, pose.rotY, 0]}>
      <group position={[0, bob, 0]}>
        {/* legs */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.2, 0.82, 0]} rotation={[s * swing * 0.9 * (1 - pose.sit) - (Math.PI / 2) * pose.sit, 0, s * 0.04 * pose.sit]}>
            <B s={[0.38, 0.72, 0.38]} p={[0, -0.36, 0]} m={res.pants} />
            <B s={[0.4, 0.1, 0.52]} p={[0, -0.77, 0.05]} m={res.sole} />
            <B s={[0.4, 0.12, 0.5]} p={[0, -0.68, 0.05]} m={res.shoe} />
            <B s={[0.12, 0.02, 0.2]} p={[0, -0.615, 0.1]} m={res.lace} shadow={false} />
          </group>
        ))}
        {/* upper body pivots at the hips */}
        <group position={[0, 0.82, 0]} rotation={[lean, 0, 0]}>
          <B s={[0.82, 0.82, 0.42]} p={[0, 0.41, 0]} m={res.hoodie} />
          {look.hood ? (
            <>
              <B s={[0.5, 0.22, 0.04]} p={[0, 0.18, 0.22]} m={res.hoodieDark} shadow={false} />
              {look.strings && <B s={[0.03, 0.2, 0.03]} p={[-0.1, 0.62, 0.225]} m={res.lace} shadow={false} />}
              {look.strings && <B s={[0.03, 0.2, 0.03]} p={[0.1, 0.62, 0.225]} m={res.lace} shadow={false} />}
              {/* hood draped on the back */}
              <B s={[0.64, 0.3, 0.16]} p={[0, 0.74, -0.24]} m={res.hoodie} r={[-0.35, 0, 0]} />
              <B s={[0.7, 0.08, 0.5]} p={[0, 0.84, -0.02]} m={res.hoodieDark} />
            </>
          ) : (
            <>
              {/* cardigan: open front over a light top + belt */}
              <B s={[0.3, 0.7, 0.04]} p={[0, 0.45, 0.215]} m={res.lace} shadow={false} />
              <B s={[0.84, 0.08, 0.44]} p={[0, 0.06, 0]} m={res.hoodieDark} />
              <B s={[0.5, 0.06, 0.46]} p={[0, 0.83, 0]} m={res.hoodieDark} />
            </>
          )}
          {/* arms */}
          {([[-1, pose.armL], [1, pose.armR]] as const).map(([s, a]) => (
            <group key={s} position={[s * 0.6, 0.76, 0]} rotation={[-s * swing + a[0], 0, s * (0.05 + a[1])]}>
              <B s={[0.37, 0.64, 0.4]} p={[0, -0.3, 0]} m={res.hoodie} />
              <B s={[0.39, 0.06, 0.42]} p={[0, -0.6, 0]} m={res.hoodieDark} />
              <B s={[0.32, 0.17, 0.34]} p={[0, -0.72, 0]} m={res.skin} />
            </group>
          ))}
          {/* head */}
          <group position={[0, 0.86, 0]} rotation={[pose.headPitch, pose.headYaw, pose.headRoll]}>
            <mesh geometry={res.headGeo} material={res.skin} position={[0, 0.32, 0]} castShadow receiveShadow />
            <mesh geometry={res.faceGeo} material={res.faceMat} position={[0, 0.3, 0.302]} />
            {look.hairStyle === "alex" ? (
              <>
                {/* blocky brown hair */}
                <B s={[0.7, 0.17, 0.66]} p={[0, 0.64, -0.01]} m={res.hair} />
                <B s={[0.7, 0.42, 0.14]} p={[0, 0.46, -0.27]} m={res.hair} />
                <B s={[0.1, 0.32, 0.6]} p={[-0.33, 0.5, -0.02]} m={res.hair} />
                <B s={[0.1, 0.28, 0.6]} p={[0.33, 0.52, -0.02]} m={res.hair} />
                <B s={[0.34, 0.13, 0.12]} p={[-0.15, 0.55, 0.28]} m={res.hair} r={[0, 0, -0.18]} />
                <B s={[0.26, 0.11, 0.12]} p={[0.17, 0.57, 0.28]} m={res.hair} r={[0, 0, 0.12]} />
                <B s={[0.2, 0.09, 0.2]} p={[0.05, 0.75, 0.1]} m={res.hair} r={[0.3, 0.2, 0]} />
              </>
            ) : (
              <>
                {/* long hair with side-swept fringe and a high ponytail */}
                <B s={[0.72, 0.16, 0.68]} p={[0, 0.65, -0.01]} m={res.hair} />
                <B s={[0.72, 0.78, 0.16]} p={[0, 0.28, -0.28]} m={res.hair} />
                <B s={[0.12, 0.7, 0.5]} p={[-0.35, 0.3, -0.06]} m={res.hair} />
                <B s={[0.12, 0.7, 0.5]} p={[0.35, 0.3, -0.06]} m={res.hair} />
                <B s={[0.5, 0.14, 0.12]} p={[0.1, 0.56, 0.29]} m={res.hair} r={[0, 0, 0.22]} />
                <B s={[0.22, 0.22, 0.22]} p={[0, 0.76, -0.3]} m={res.hair} />
                <B s={[0.18, 0.5, 0.18]} p={[0, 0.5, -0.45]} m={res.hair} r={[0.35, 0, 0]} />
                <B s={[0.05, 0.08, 0.05]} p={[-0.34, 0.12, 0.08]} m={res.lace} shadow={false} />
                <B s={[0.05, 0.08, 0.05]} p={[0.34, 0.12, 0.08]} m={res.lace} shadow={false} />
              </>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
