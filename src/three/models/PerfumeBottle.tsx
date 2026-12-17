import { forwardRef, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { BottleDesign } from '@/types'
import { getBottleParts, getCapGeometry } from './bottleGeometry'
import { createLabelTexture } from '../materials/labelTexture'
import { makeGlass, makeGold, makeLiquid, makeMetal, type Quality } from '../materials/materials'

export interface PerfumeBottleProps {
  design: BottleDesign
  /** Short name printed under the wordmark, e.g. "OUD". */
  labelTitle: string
  labelDetail: string
  quality?: Quality
  /** World-space y of the bottle base, so every shape sits on the same floor. */
  floor?: number
}

/**
 * Original procedural perfume bottle: thick transmissive glass body, coloured liquid,
 * gold collar, metallic cap and a gold-leaf silkscreen label. No external model files.
 * The bottle sits with its base at y = bodyBottom (≈ -1) and is ~3 units tall.
 */
export const PerfumeBottle = forwardRef<THREE.Group, PerfumeBottleProps>(function PerfumeBottle({ design, labelTitle, labelDetail, quality = 'standard', floor = -1.1 }, ref) {
  const parts = getBottleParts(design.shape)
  const capGeo = getCapGeometry(parts.cap)

  const glass = useMemo(() => makeGlass(design.glassTint, quality, parts.flat), [design.glassTint, quality, parts.flat])
  const liquid = useMemo(() => makeLiquid(design.liquid, quality), [design.liquid, quality])
  const capMat = useMemo(() => makeMetal(design.cap), [design.cap])
  const gold = useMemo(makeGold, [])
  const neckGlass = useMemo(() => makeGlass(design.glassTint, quality === 'ultra' ? 'standard' : quality, false), [design.glassTint, quality])

  const labelTex = useMemo(() => createLabelTexture(labelTitle, labelDetail), [labelTitle, labelDetail])
  // Light liquids get a dark lacquer print for contrast; dark liquids get gold leaf.
  const lightLiquid = useMemo(() => new THREE.Color(design.liquid).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6, [design.liquid])
  const labelMat = useMemo(
    () =>
      lightLiquid
        ? new THREE.MeshStandardMaterial({ color: '#2a2016', metalness: 0.5, roughness: 0.4, alphaMap: labelTex, transparent: true, depthWrite: false, side: THREE.FrontSide })
        : new THREE.MeshStandardMaterial({ color: '#E4C98C', metalness: 0.75, roughness: 0.32, emissive: '#b8924a', emissiveIntensity: 0.55, alphaMap: labelTex, transparent: true, depthWrite: false, envMapIntensity: 1.6, side: THREE.FrontSide }),
    [labelTex, lightLiquid],
  )
  const labelGeo = useMemo(() => {
    const l = parts.label
    if (l.kind === 'plane') return new THREE.PlaneGeometry(l.width, l.height)
    const theta = l.width / l.depth
    return new THREE.CylinderGeometry(l.depth, l.depth, l.height, 48, 1, true, -theta / 2, theta)
  }, [parts.label])

  // Geometries from getBottleParts are cached & shared; everything created here is disposed on change/unmount.
  useEffect(() => () => glass.dispose(), [glass])
  useEffect(() => () => neckGlass.dispose(), [neckGlass])
  useEffect(() => () => liquid.dispose(), [liquid])
  useEffect(() => () => capMat.dispose(), [capMat])
  useEffect(() => () => gold.dispose(), [gold])
  useEffect(() => () => { labelTex.dispose(); labelMat.dispose() }, [labelTex, labelMat])
  useEffect(() => () => labelGeo.dispose(), [labelGeo])

  const neckH = 0.14
  const collarY = parts.bodyTop + 0.05
  const capY = parts.bodyTop + neckH + parts.cap.height / 2
  const blackCap = design.cap === 'black-gold'

  return (
    <group ref={ref} dispose={null}>
     <group position-y={floor - parts.bodyBottom}>
      <group scale={parts.bodyScale}>
        <group rotation-y={parts.bodyRotationY}>
          <mesh geometry={parts.liquid} material={liquid} renderOrder={0} />
          <mesh geometry={parts.glass} material={glass} renderOrder={1} />
        </group>
        <mesh geometry={labelGeo} material={labelMat} position={[0, parts.label.y, parts.label.kind === 'plane' ? parts.label.depth : 0]} renderOrder={2} />
      </group>

      {/* neck + collar */}
      <mesh position={[0, parts.bodyTop + neckH / 2, 0]} material={neckGlass}>
        <cylinderGeometry args={[parts.neckRadius * 0.85, parts.neckRadius, neckH, 32]} />
      </mesh>
      <mesh position={[0, collarY, 0]} material={gold}>
        <cylinderGeometry args={[parts.neckRadius + 0.07, parts.neckRadius + 0.07, 0.06, 48]} />
      </mesh>

      {/* cap */}
      <mesh geometry={capGeo} material={capMat} position={[0, capY, 0]} />
      {blackCap && (
        <mesh position={[0, parts.bodyTop + neckH + 0.05, 0]} material={gold}>
          <cylinderGeometry args={[parts.cap.width + 0.012, parts.cap.width + 0.012, 0.05, 8]} />
        </mesh>
      )}
      {parts.cap.kind === 'block' && (
        <mesh position={[0, capY + parts.cap.height / 2 + 0.001, 0]} rotation-x={-Math.PI / 2} material={gold}>
          <planeGeometry args={[parts.cap.width * 0.6, parts.cap.depth * 0.6]} />
        </mesh>
      )}
     </group>
    </group>
  )
})

export function bottleHeight(design: BottleDesign) {
  const p = getBottleParts(design.shape)
  return p.bodyTop + 0.14 + p.cap.height - p.bodyBottom
}
