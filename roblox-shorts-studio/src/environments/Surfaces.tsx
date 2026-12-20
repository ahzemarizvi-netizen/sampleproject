import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../lib/time";

type TexFn = () => THREE.Texture;

/** Material whose texture repeat follows world size, so planks/wallpaper keep a constant scale. */
export const useTexMat = (tex: TexFn | null, w: number, h: number, scale: number, opts: THREE.MeshStandardMaterialParameters = {}) => {
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ roughness: 0.85, ...opts });
    if (tex) {
      const t = tex().clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(w / scale, h / scale);
      t.needsUpdate = true;
      m.map = t;
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, scale]);
  useEffect(() => () => { mat.map?.dispose(); mat.dispose(); }, [mat]);
  return mat;
};

const boxGeo = new THREE.BoxGeometry(1, 1, 1);

/** Axis-aligned wall slab. `inside` / `outside` textures are put on the faces pointing into / out of the house. */
export const Slab: React.FC<{
  min: V3; max: V3;
  inside: TexFn | null; outside?: TexFn | null;
  inFace: "+x" | "-x" | "+z" | "-z" | "both";
  insideColor?: string; outsideColor?: string; scale?: number;
}> = ({ min, max, inside, outside = null, inFace, insideColor = "#ffffff", outsideColor = "#ffffff", scale = 2.2 }) => {
  const size: V3 = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  const center: V3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
  const along = inFace.includes("x") ? size[2] : size[0];
  const inMat = useTexMat(inside, along, size[1], scale, { color: insideColor });
  const outMat = useTexMat(outside, along, size[1], 2.6, { color: outsideColor });
  const edge = useTexMat(null, 1, 1, 1, { color: "#2a2420" });
  // BoxGeometry groups: +x, -x, +y, -y, +z, -z
  const mats = useMemo(() => {
    const m: THREE.Material[] = [edge, edge, edge, edge, edge, edge];
    const idx = { "+x": 0, "-x": 1, "+z": 4, "-z": 5 } as const;
    if (inFace === "both") {
      if (size[0] < size[2]) { m[0] = inMat; m[1] = inMat; } else { m[4] = inMat; m[5] = inMat; }
    } else {
      const i = idx[inFace];
      m[i] = inMat;
      m[i % 2 === 0 ? i + 1 : i - 1] = outside ? outMat : inMat;
    }
    return m;
  }, [inMat, outMat, edge, inFace, outside, size]);
  return <mesh geometry={boxGeo} material={mats} position={center} scale={size} castShadow receiveShadow />;
};

/** Simple coloured/textured box prop */
export const Box: React.FC<{ s: V3; p: V3; color?: string; r?: V3; rough?: number; metal?: number; emissive?: string; ei?: number; cast?: boolean; map?: THREE.Texture }> = ({
  s, p, color = "#555", r = [0, 0, 0], rough = 0.8, metal = 0, emissive, ei = 1, cast = true, map,
}) => {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive: emissive ?? "#000000", emissiveIntensity: emissive ? ei : 0, map: map ?? null }),
    [color, rough, metal, emissive, ei, map],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return <mesh geometry={boxGeo} material={mat} scale={s} position={p} rotation={r} castShadow={cast} receiveShadow />;
};
