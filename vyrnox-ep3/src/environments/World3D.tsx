import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ALEX_LOOK, Blocky, MOM_LOOK } from "../characters/Blocky";
import { StaticBeing } from "../characters/StaticBeing";
import { EchoRings, HoloPanels, Mug, Phone } from "../components/Props3D";
import { disposeTextures } from "../lib/textures";
import type { V3 } from "../lib/time";
import { headPos } from "../scenes/base";
import type { World } from "../scenes/types";
import { Dust } from "./Atmosphere";
import { Bedroom, CYAN, PURPLE } from "./Bedroom";
import { C, Corridor, CORRIDOR_MID_X } from "./Corridor";
import { R } from "./layout";

const PORTRAIT_FOV = 1.6;
const HOLO_POS: V3 = [R.desk[0], 1.75, R.desk[2] - 0.05];
const DUST_BOX: [V3, V3] = [[-3.8, 0.2, -3.8], [3.8, 3.0, 3.8]];
const HALL_DUST: [V3, V3] = [[C.x0, 0.2, C.z0], [C.alcove.x1, 3.0, C.z1]];

const CameraRig: React.FC<{ cam: World["cam"]; exposure: number }> = ({ cam, exposure }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  gl.toneMappingExposure = exposure;
  camera.position.set(...cam.pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(...cam.look);
  camera.rotateZ(cam.roll);
  camera.fov = cam.fov * PORTRAIT_FOV;
  camera.near = 0.02;
  camera.far = 80;
  camera.updateProjectionMatrix();
  return null;
};

const Atmos: React.FC = () => {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    scene.fog = new THREE.FogExp2("#0b0718", 0.035);
    scene.background = new THREE.Color("#05030c");
    return () => { scene.fog = null; disposeTextures(); };
  }, [scene]);
  return null;
};

export const World3D: React.FC<{ w: World; t: number }> = ({ w, t }) => {
  const keyTarget = useMemo(() => { const o = new THREE.Object3D(); o.position.set(R.chair[0], 1.0, R.chair[2]); return o; }, []);
  const L = w.lights;
  const n = w.neon;
  const h = headPos(w);
  const win = w.window + (1 - w.window) * w.cityWake;
  const phoneOn = w.phone.mode !== "off" && w.phone.mode !== "ghost" && w.phone.mode !== "dead";
  return (
    <>
      <Atmos />
      <CameraRig cam={w.cam} exposure={w.exposure} />
      <hemisphereLight args={["#5b4a9a", "#120a1c", 0.9 * (0.45 + 0.55 * L.key)]} />
      <ambientLight color="#2a2244" intensity={0.35 + 0.3 * L.key} />
      {/* neon practicals */}
      <pointLight position={[-2.6, 2.9, -2.8]} color={PURPLE} intensity={9 * n} distance={7} decay={1.6} />
      <pointLight position={[2.8, 2.9, 2.6]} color={PURPLE} intensity={7 * n} distance={7} decay={1.6} />
      <pointLight position={[R.desk[0], 1.1, R.desk[2] + 0.6]} color={CYAN} intensity={3 * n} distance={4} decay={1.6} />
      <pointLight position={[R.bed[0], 0.25, R.bed[2]]} color={CYAN} intensity={4 * n} distance={3.5} decay={1.6} />
      {/* holo glow onto Alex's face */}
      <pointLight position={[HOLO_POS[0], HOLO_POS[1], HOLO_POS[2] + 0.5]} color={w.holo.mode === "quiz" || w.holo.mode === "score" ? "#7ffcff" : "#8fb8ff"} intensity={3.2 * w.holo.alpha} distance={4.5} decay={1.6} />
      {/* soft key from the ceiling, casting the shadows */}
      <primitive object={keyTarget} />
      <spotLight position={[0.2, 3.1, 0.4]} target={keyTarget} angle={0.9} penumbra={0.9} distance={9} decay={1.5} color="#c8b8ff" intensity={20 * L.key} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
      {/* window city light */}
      <pointLight position={[-3.4, 1.8, 1.1]} color="#6aa8ff" intensity={5 * win + 10 * (1 - L.key) * win} distance={9} decay={1.3} />
      {/* hallway: red emergency lights (flickering) and moonlight from the far window */}
      {C.lights.map((z, i) => (
        <group key={z}>
          <pointLight position={[CORRIDOR_MID_X, C.h - 0.35, z]} color="#ff2a3c" intensity={3.2 * L.corridor[i] * (1 - L.power)} distance={5.5} decay={1.5} />
          <pointLight position={[CORRIDOR_MID_X, C.h - 0.35, z]} color="#ffd2a0" intensity={4.5 * L.power} distance={6} decay={1.5} />
        </group>
      ))}
      <pointLight position={[CORRIDOR_MID_X, 2.0, C.z1 - 0.6]} color="#7a9cff" intensity={7} distance={9} decay={1.3} />
      <pointLight position={[CORRIDOR_MID_X - 0.6, 1.9, 2.4]} color="#5a4cff" intensity={3.5} distance={5} decay={1.4} />
      <pointLight position={[CORRIDOR_MID_X - 0.5, 2.3, 9.0]} color="#4a6cff" intensity={3.5} distance={5} decay={1.4} />
      <pointLight position={[CORRIDOR_MID_X, 2.4, 5.6]} color="#8a4cff" intensity={2.5} distance={5} decay={1.4} />
      {/* red emergency light spilling in through the door as it is forced; dim fill by the door */}
      <pointLight position={[R.x - 0.15, 1.7, 1.3]} color={L.power > 0.5 ? "#ffcf9a" : "#ff2a3c"} intensity={4 * Math.min(1, w.doorOpen * 4)} distance={5} decay={1.5} />
      <pointLight position={[2.6, 2.7, 2.4]} color="#7a5cff" intensity={6 * L.key} distance={4.5} decay={1.5} />
      {/* the Static: cold white-blue flicker from its body, red from its eyes */}
      {w.stat.visible && (
        <>
          <pointLight position={[w.stat.pos[0] + Math.sin(w.stat.rotY) * 0.5, 1.8, w.stat.pos[2] + Math.cos(w.stat.rotY) * 0.5]} color="#cfe0ff" intensity={L.staticGlow * (1.6 + 1.4 * Math.abs(Math.sin(t * 37) * Math.sin(t * 13)))} distance={3.2} decay={1.5} />
          <pointLight position={[w.stat.pos[0] + Math.sin(w.stat.rotY) * 0.45, 2.65, w.stat.pos[2] + Math.cos(w.stat.rotY) * 0.45]} color="#ff2040" intensity={L.staticGlow * 1.8 * w.stat.eyes} distance={2.8} decay={1.5} />
        </>
      )}
      {/* blackout: cool standby-monitor glow in front of him, so the dark is blue as well as red */}
      <pointLight position={[0.7, 2.3, -3.3]} color="#4a5cff" intensity={4 * L.red} distance={4} decay={1.5} />
      {/* blackout: red standby LED + faint red bounce */}
      <pointLight position={[R.desk[0] + 0.9, 0.95, R.desk[2] + 0.35]} color="#ff2a3c" intensity={1.0 * L.red} distance={4} decay={1.4} />
      <mesh position={[R.desk[0] + 0.95, R.deskTop + 0.03, R.desk[2] + 0.3]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshBasicMaterial color={L.red > 0.05 ? "#ff3040" : "#401016"} toneMapped={false} />
      </mesh>
      {/* phone screen glow on his face */}
      {phoneOn && <pointLight position={[w.phone.pos[0], w.phone.pos[1] + 0.18, w.phone.pos[2]]} color={w.phone.mode === "warn" ? "#ff4a6a" : w.phone.mode === "countdown" || w.phone.mode === "signal" ? "#b98cff" : "#9ad8ff"} intensity={w.phone.mode === "warn" ? 0.9 : 0.22} distance={1.8} decay={1.6} />}
      {/* blackout: cold fill through the dead window so the room still reads; red leak round the shut door */}
      <pointLight position={[-1.5, 3.0, -2.2]} color="#4a5cff" intensity={1.6 * (1 - L.power)} distance={8} decay={1.3} />
      {/* the Static coming apart: a cold white burst */}
      <pointLight position={[w.stat.pos[0], 2.0, w.stat.pos[2]]} color="#dfe8ff" intensity={L.burst * 9} distance={5} decay={1.4} />
      <pointLight position={[R.x - 0.3, 0.35, 1.05]} color="#ff2a3c" intensity={2.6 * (1 - L.power) * (w.doorOpen < 0.5 ? 1 : 0)} distance={3.5} decay={1.5} />
      {/* power back: warm fill on faces */}
      <pointLight position={[2.0, 2.3, -0.4]} color="#ffd7b0" intensity={3.5 * L.power} distance={6} decay={1.4} />
      {/* reveal: cyan glow from Future Alex's eyes */}
      <pointLight position={[w.future.pos[0] - 0.05, 2.05, w.future.pos[2] - 0.45]} color={CYAN} intensity={4.5 * L.futureGlow} distance={2.6} decay={1.5} />
      <pointLight position={[w.future.pos[0] + 0.6, 2.6, w.future.pos[2] + 0.8]} color="#6a4cff" intensity={5 * L.futureGlow} distance={3.5} decay={1.5} />

      <Bedroom t={t} neon={n} window={w.window} doorOpen={w.doorOpen} hall={0} chairRot={w.chairRot} crack={w.crack} wake={w.cityWake} />
      <Corridor red={L.corridor} power={L.power} />
      <StaticBeing pose={w.stat} t={w.statClock} />
      <Blocky id="alex" pose={w.alex} look={ALEX_LOOK} />
      <Blocky id="future" pose={w.future} look={ALEX_LOOK} />
      <Blocky id="mom" pose={w.mom} look={MOM_LOOK} />
      <HoloPanels mode={w.holo.mode} t={t} lt={w.holo.lt} alpha={w.holo.alpha} pos={HOLO_POS} />
      <EchoRings pos={[h[0], h[1] + 0.05, h[2]]} t={t} strength={w.echo.strength} color={w.echo.color} />
      <Phone pos={w.phone.pos} rot={w.phone.rot} mode={w.phone.mode} lt={w.phone.lt} buzz={w.phone.buzz} val={w.phone.val ?? 0} t={t} />
      <Mug pos={w.mug.pos} rot={w.mug.rot} />
      <Dust t={t} count={140} box={HALL_DUST} color="#9a8aa8" size={0.012} opacity={0.3} />
      <Dust t={t} count={260} box={DUST_BOX} color={n > 0.5 ? "#c9b8ff" : "#8a7aa8"} size={0.012} opacity={0.35 + 0.2 * n} />
    </>
  );
};
