import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Blocky } from "../characters/Blocky";
import { drawCamPanel, drawScreen, SCREEN_H, SCREEN_W } from "../components/screen";
import { disposeTextures } from "../lib/textures";
import { noise1, type V3 } from "../lib/time";
import type { World } from "../scenes/types";
import { Beam, Dust, FogBank } from "./Atmosphere";
import { House } from "./House";
import { L } from "./layout";
import { Shatter } from "./Shatter";
import { Yard } from "./Yard";

const MOON_DIR = new THREE.Vector3(-0.42, 0.36, 0.83).normalize(); // direction *towards* the moon
const FOG_OUT = { area: [-26, 26, 5, 40] as [number, number, number, number], y: [0.3, 1.8] as [number, number], size: [5, 10] as [number, number] };
const FOG_IN = { area: [-5, 5, -10, 3] as [number, number, number, number], y: [0.8, 2.6] as [number, number], size: [2.5, 4] as [number, number] };
const DUST_BOX: [V3, V3] = [[-5.5, 0.3, -11.5], [5.5, 3.2, 3.8]];

const PORTRAIT_FOV = 1.6;

const CameraRig: React.FC<{ cam: World["cam"]; exposure: number }> = ({ cam, exposure }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  gl.toneMappingExposure = exposure;
  camera.position.set(...cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(...cam.look);
  camera.rotateZ(cam.roll);
  // shot fovs are authored as "landscape-feel" lenses; portrait 9:16 needs a wider vertical fov
  camera.fov = cam.fov * PORTRAIT_FOV;
  camera.near = 0.05;
  camera.far = 400;
  camera.updateProjectionMatrix();
  return null;
};

const Atmos: React.FC<{ fog: number }> = ({ fog }) => {
  const scene = useThree((s) => s.scene);
  const f = useMemo(() => new THREE.FogExp2("#151d30", fog), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    scene.fog = f;
    scene.background = new THREE.Color("#070b14");
    return () => { scene.fog = null; disposeTextures(); };
  }, [scene, f]);
  f.density = fog;
  return null;
};

/** Chat bubble / name-tag sprites drawn on a canvas each frame. */
const Label: React.FC<{ pos: V3; text: string; kind: "chat" | "tag"; opacity: number; typing?: boolean; t: number }> = ({ pos, text, kind, opacity, typing, t }) => {
  const res = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = kind === "chat" ? 300 : 110;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false, toneMapped: false });
    return { c, tex, mat };
  }, [kind]);
  useEffect(() => () => { res.tex.dispose(); res.mat.dispose(); }, [res]);
  const g = res.c.getContext("2d")!;
  g.clearRect(0, 0, res.c.width, res.c.height);
  g.font = kind === "chat" ? "800 64px 'Inter', 'DejaVu Sans', Arial, sans-serif" : "800 56px 'Inter', 'DejaVu Sans', Arial, sans-serif";
  if (kind === "chat") {
    const words = text.split(" ");
    const half = Math.ceil(words.length / 2);
    const linesTxt = typing ? [] : [words.slice(0, half).join(" "), words.slice(half).join(" ")];
    const w = typing ? 260 : Math.min(1000, Math.max(...linesTxt.map((s) => g.measureText(s).width)) + 90);
    const h = typing ? 140 : 210;
    const x = (1024 - w) / 2;
    g.fillStyle = "rgba(255,255,255,0.94)";
    g.beginPath();
    g.roundRect(x, 20, w, h, 36);
    g.fill();
    g.beginPath(); g.moveTo(492, 18 + h); g.lineTo(532, 18 + h); g.lineTo(512, 65 + h); g.fill();
    g.fillStyle = "#111";
    g.textAlign = "center";
    if (typing) {
      for (let i = 0; i < 3; i++) {
        const k = Math.max(0, Math.sin(t * 7 - i * 0.9));
        g.globalAlpha = 0.35 + 0.65 * k;
        g.beginPath(); g.arc(452 + i * 60, 90 - k * 8, 16, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
    } else linesTxt.forEach((s, i) => g.fillText(s, 512, 100 + i * 82));
  } else {
    g.textAlign = "center";
    g.lineWidth = 10;
    g.strokeStyle = "rgba(0,0,0,0.7)";
    g.strokeText(text, 512, 75);
    g.fillStyle = "#ffffff";
    g.fillText(text, 512, 75);
  }
  res.tex.needsUpdate = true;
  res.mat.opacity = opacity;
  const sc = kind === "chat" ? [2.4, 0.7, 1] : [2.4, 0.26, 1];
  return <sprite material={res.mat} position={pos} scale={sc as V3} visible={opacity > 0.01} renderOrder={10} />;
};

export const World3D: React.FC<{ w: World; t: number }> = ({ w, t }) => {
  const screen = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = SCREEN_W;
    c.height = SCREEN_H;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return { c, tex };
  }, []);
  useEffect(() => () => screen.tex.dispose(), [screen]);
  drawScreen(screen.c.getContext("2d")!, w.screen.mode, w.screen.t);
  screen.tex.needsUpdate = true;
  const camPanel = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 350;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { c, tex };
  }, []);
  useEffect(() => () => camPanel.tex.dispose(), [camPanel]);
  drawCamPanel(camPanel.c.getContext("2d")!, w.panel.on, t);
  camPanel.tex.needsUpdate = true;
  const eyeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4f6ff", transparent: true, opacity: 0, toneMapped: false, fog: false }), []);
  useEffect(() => () => eyeMat.dispose(), [eyeMat]);
  eyeMat.opacity = 0.85 * w.darkEyes;
  const winEyeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4f6ff", transparent: true, opacity: 0, toneMapped: false, fog: false }), []);
  useEffect(() => () => winEyeMat.dispose(), [winEyeMat]);
  winEyeMat.opacity = 0.9 * w.winEyes;

  const moonTarget = useMemo(() => new THREE.Object3D(), []);
  const lampTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(L.lamppost[0] - 0.8, 0, L.lamppost[2]); return o; }, []);
  const bulbTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(L.bulb[0], 0, L.bulb[2]); return o; }, []);

  const lt = w.lights;
  const flicker = 0.85 + 0.15 * (noise1(t * 9, 3) > -0.6 ? 1 : 0.2) * (0.9 + 0.1 * noise1(t * 31, 8));
  const bulb = lt.bulb * flicker;
  const moonPos: V3 = [MOON_DIR.x * 60, MOON_DIR.y * 60, MOON_DIR.z * 60];
  const lampHead: V3 = [L.lamppost[0] - 0.8, 3.92, L.lamppost[2]];
  const [mx, my, mz] = L.monitor.pos;
  // moon shafts through the window and the open door, following the light direction
  const shaft = (o: V3, len: number): V3 => [o[0] - MOON_DIR.x * len, o[1] - MOON_DIR.y * len, o[2] - MOON_DIR.z * len];
  const winC: V3 = [(L.window.x0 + L.window.x1) / 2, (L.window.y0 + L.window.y1) / 2, L.frontZ];
  const doorC: V3 = [0, 1.4, L.frontZ];
  const doorOpen = Math.min(1, w.doorAngle / 1.2);

  return (
    <>
      <Atmos fog={w.fog} />
      <CameraRig cam={w.cam} exposure={w.exposure} />
      <hemisphereLight args={["#4a5f8e", "#1a140e", 1.6]} />
      <ambientLight color="#26304a" intensity={0.6} />
      <primitive object={moonTarget} />
      <directionalLight
        position={moonPos}
        target={moonTarget}
        color="#a9bcff"
        intensity={5.5 * lt.moon}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={10}
        shadow-camera-far={120}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
      />
      {/* ceiling bulb: warm, flickering, casts the interior shadows */}
      <primitive object={bulbTarget} />
      <spotLight position={L.bulb} target={bulbTarget} angle={1.25} penumbra={0.8} distance={14} decay={1.6} color="#ffc78a" intensity={26 * bulb} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
      <pointLight position={[L.bulb[0], L.bulb[1] - 0.2, L.bulb[2]]} color="#ffbe7a" intensity={5 * bulb} distance={10} decay={1.8} />
      <pointLight position={L.hallBulb} color="#ffb070" intensity={7 * lt.hall * flicker} distance={8} decay={1.8} />
      {/* monitor glow */}
      <pointLight position={[mx, my + 0.1, mz + 0.6]} color={w.screen.mode === "warn" || w.screen.mode === "msg" ? "#ff6a7a" : w.screen.mode === "sender" ? "#b48cff" : "#79b8ff"} intensity={6 * lt.monitor * w.screen.glow} distance={6} decay={1.7} />
      <pointLight position={[0, 2.4, 0]} color="#ff2020" intensity={5 * lt.alarm} distance={12} decay={1.5} />
      {/* yard lamp + porch light */}
      <primitive object={lampTarget} />
      <spotLight position={lampHead} target={lampTarget} angle={0.62} penumbra={0.55} distance={14} decay={1.4} color="#ffd6a0" intensity={45 * lt.lamp} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
      <pointLight position={[1.1, 2.7, L.frontZ + 0.5]} color="#ffb060" intensity={2.5 * lt.porch * flicker} distance={6} decay={1.8} />
      {/* practical key on the inside of the front door (knock / whisper shots) */}
      <pointLight position={[0.6, 2.7, 2.4]} color="#ffb877" intensity={7 * lt.doorKey * flicker} distance={6} decay={1.6} />
      {/* soft spill from the house windows onto the clone's face in the yard */}
      <pointLight position={[L.cloneYard[0] - 0.6, 2.3, L.cloneYard[2] - 1.6]} color="#c9d4ff" intensity={4 * lt.cloneFill} distance={4} decay={1.6} />
      {/* cool moon fill pouring in through the open front door */}
      <pointLight position={[0.3, 2.1, L.frontZ + 0.6]} color="#9fb4ff" intensity={9 * doorOpen * lt.moon} distance={9} decay={1.5} />
      <pointLight position={[L.spawn[0], 1.2, L.spawn[2]]} color="#5ad1ff" intensity={14 * lt.spawn} distance={8} decay={1.6} />
      {/* Part 4: spill from the spawn beam onto faces standing on / near the pad */}
      <pointLight position={[L.spawn[0], 2.3, L.spawn[2] - 1.6]} color="#8fe6ff" intensity={3 * lt.spawn} distance={5} decay={1.6} />

      {/* door-cam panel glow, and a faint cool fill on the bedroom door across the room */}
      <pointLight position={[L.doorCam[0], L.doorCam[1], L.doorCam[2] - 0.35]} color="#9affc0" intensity={1.6 * w.panel.on} distance={2.5} decay={1.6} />
      <pointLight position={[0.3, 2.5, L.partitionZ + 1.3]} color="#8a7cff" intensity={6 * lt.bedFill} distance={4.5} decay={1.5} />

      <House s={{ doorAngle: w.doorAngle, doorRattle: w.doorRattle, screenTex: screen.tex, screenGlow: w.screen.glow, clockMinute: w.clockMinute, bedDoorAngle: w.bedDoorAngle, bedDoorRattle: w.bedDoorRattle, camTex: camPanel.tex, camGlow: w.panel.on }} />
      {/* the other one, in the dark behind the bedroom door: just two pale eyes */}
      {[-0.09, 0.09].map((dx) => (
        <mesh key={dx} position={[L.bedDoor.hingeX + 0.82 + dx, 2.02, L.partitionZ - 0.7]} material={eyeMat} visible={w.darkEyes > 0.01}>
          <boxGeometry args={[0.07, 0.045, 0.01]} />
        </mesh>
      ))}
      {/* epilogue: in the dark front window, two pale eyes */}
      {[-0.09, 0.09].map((dx) => (
        <mesh key={`w${dx}`} position={[3.8 + dx, 2.0, L.frontZ - 0.4]} material={winEyeMat} visible={w.winEyes > 0.01}>
          <boxGeometry args={[0.07, 0.045, 0.01]} />
        </mesh>
      ))}
      <Yard lamp={lt.lamp} spawnGlow={lt.spawn} />
      <Shatter fx={w.shatter.a} />
      <Shatter fx={w.shatter.b} />
      <Blocky id="alex" pose={w.alex} />
      <Blocky id="clone" pose={w.clone} />

      {/* fake volumetrics */}
      <Beam from={winC} to={shaft(winC, 5.6)} r0={1.0} r1={1.5} sides={4} color="#7f9cff" intensity={0.22 * lt.moon} />
      <Beam from={doorC} to={shaft(doorC, 5.0)} r0={0.8} r1={1.3} sides={4} color="#7f9cff" intensity={0.3 * lt.moon * doorOpen} />
      <Beam from={lampHead} to={[lampHead[0], 0, lampHead[2]]} r0={0.12} r1={2.3} color="#ffd6a0" intensity={0.22 * lt.lamp} />
      <Beam from={L.bulb} to={[L.bulb[0], 0.2, L.bulb[2]]} r0={0.08} r1={2.4} color="#ffc78a" intensity={0.05 * bulb} />
      <Beam from={[L.spawn[0], 0.1, L.spawn[2]]} to={[L.spawn[0], 9, L.spawn[2]]} r0={1.1} r1={0.9} color="#5ad1ff" intensity={0.5 * lt.spawn} />
      <FogBank t={t} count={34} area={FOG_OUT.area} y={FOG_OUT.y} size={FOG_OUT.size} opacity={0.28} color="#9aa8c4" seed={3} />
      <FogBank t={t} count={10} area={FOG_IN.area} y={FOG_IN.y} size={FOG_IN.size} opacity={0.06} color="#c8b8a0" seed={8} />
      <Dust t={t} count={450} box={DUST_BOX} color="#ffe2b0" size={0.018} opacity={0.6} />

      <Label pos={[w.alex.pos[0], 2.85 + w.alex.pos[1], w.alex.pos[2]]} text={w.tagText} kind="tag" opacity={w.tags.alex * (w.alex.visible ? 1 : 0)} t={t} />
      <Label pos={[w.clone.pos[0], 2.85 + w.clone.pos[1], w.clone.pos[2]]} text={w.cloneTag} kind="tag" opacity={w.tags.clone * (w.clone.visible ? 1 : 0)} t={t} />
      <Label pos={[w.clone.pos[0], 3.35, w.clone.pos[2]]} text={w.chat.text} kind="chat" typing={w.chat.typing} opacity={w.chat.show} t={t} />
    </>
  );
};
