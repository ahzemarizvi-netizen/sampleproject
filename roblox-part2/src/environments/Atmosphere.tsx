import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { fogCard } from "../lib/textures";
import { mulberry32, type V3 } from "../lib/time";

/** Soft additive light shaft (fake volumetric light) between two points. */
export const Beam: React.FC<{ from: V3; to: V3; r0: number; r1: number; color: string; intensity: number; sides?: number }> = ({ from, to, r0, r1, color, intensity, sides = 24 }) => {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const geo = useMemo(() => new THREE.CylinderGeometry(r0, r1, 1, sides, 1, true), [r0, r1, sides]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: new THREE.Color(color) }, uI: { value: 0 } },
        vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
          void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = mv.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform vec3 uColor; uniform float uI; varying vec3 vN; varying vec3 vV; varying vec2 vUv;
          void main(){ float f = abs(dot(normalize(vN), normalize(-vV))); float a = uI * pow(f, 2.2) * pow(vUv.y, 1.6);
          gl_FragColor = vec4(uColor * a, 1.0); }`,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [color],
  );
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  mat.uniforms.uI.value = intensity;
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(from[0] - to[0], from[1] - to[1], from[2] - to[2]).normalize());
  return <mesh geometry={geo} material={mat} position={mid} quaternion={q} scale={[1, len, 1]} visible={intensity > 0.001} renderOrder={5} />;
};

/** Drifting fog cards (camera-facing sprites) – cheap "volumetric" ground fog. */
export const FogBank: React.FC<{ t: number; count: number; area: [number, number, number, number]; y: [number, number]; size: [number, number]; opacity: number; color: string; seed: number }> = ({
  t, count, area, y, size, opacity, color, seed,
}) => {
  const items = useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: count }, () => ({ x: area[0] + r() * (area[1] - area[0]), z: area[2] + r() * (area[3] - area[2]), y: y[0] + r() * (y[1] - y[0]), s: size[0] + r() * (size[1] - size[0]), sp: 0.08 + r() * 0.2, ph: r() * 6, o: 0.5 + r() * 0.5 }));
  }, [count, area, y, size, seed]);
  const mats = useMemo(() => items.map((it) => new THREE.SpriteMaterial({ map: fogCard(), color, transparent: true, opacity: opacity * it.o, depthWrite: false, rotation: it.ph })), [items, color, opacity]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);
  return (
    <group>
      {items.map((it, i) => (
        <sprite key={i} material={mats[i]} position={[it.x + Math.sin(t * it.sp + it.ph) * 1.5 + t * it.sp * 0.5, it.y, it.z]} scale={[it.s * 1.6, it.s, 1]} />
      ))}
    </group>
  );
};

/** Dust motes floating in the light. */
export const Dust: React.FC<{ t: number; count: number; box: [V3, V3]; color: string; size: number; opacity: number }> = ({ t, count, box, color, size, opacity }) => {
  const { geo, base } = useMemo(() => {
    const r = mulberry32(99);
    const base = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) base.set([box[0][0] + r() * (box[1][0] - box[0][0]), box[0][1] + r() * (box[1][1] - box[0][1]), box[0][2] + r() * (box[1][2] - box[0][2]), r() * 6.28], i * 4);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return { geo, base };
  }, [count, box]);
  const mat = useMemo(() => new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }), [color, size, opacity]);
  useEffect(() => () => { geo.dispose(); mat.dispose(); }, [geo, mat]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < count; i++) {
    const [x, y, z, p] = [base[i * 4], base[i * 4 + 1], base[i * 4 + 2], base[i * 4 + 3]];
    pos.setXYZ(i, x + Math.sin(t * 0.21 + p) * 0.35, y + Math.sin(t * 0.13 + p * 2) * 0.25 - ((t * 0.02 + p) % 0.5), z + Math.cos(t * 0.17 + p) * 0.35);
  }
  pos.needsUpdate = true;
  return <points geometry={geo} material={mat} />;
};
