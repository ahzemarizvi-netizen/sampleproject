import * as THREE from 'three'
import type { BottleDesign } from '@/types'

export type Quality = 'ultra' | 'standard' | 'lite'

const CAP_COLORS: Record<BottleDesign['cap'], { color: string; roughness: number }> = {
  gold: { color: '#C6A15B', roughness: 0.2 },
  champagne: { color: '#E8D3A6', roughness: 0.26 },
  'black-gold': { color: '#0c0b0a', roughness: 0.12 },
}

/** Polished metal for caps and collars. */
export function makeMetal(cap: BottleDesign['cap']) {
  const spec = CAP_COLORS[cap]
  if (cap === 'black-gold') {
    return new THREE.MeshPhysicalMaterial({ color: spec.color, metalness: 0.4, roughness: spec.roughness, clearcoat: 1, clearcoatRoughness: 0.05 })
  }
  return new THREE.MeshStandardMaterial({ color: spec.color, metalness: 1, roughness: spec.roughness, envMapIntensity: 1.4 })
}

export const makeGold = () => new THREE.MeshStandardMaterial({ color: '#C6A15B', metalness: 1, roughness: 0.18, envMapIntensity: 1.5 })

/** Physically based glass. `lite` swaps transmission for cheap alpha blending on low-end devices. */
export function makeGlass(tint: string, quality: Quality, flat: boolean) {
  if (quality === 'lite') {
    return new THREE.MeshPhysicalMaterial({
      color: tint, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.28, clearcoat: 1, clearcoatRoughness: 0.04,
      envMapIntensity: 1.6, depthWrite: false, flatShading: flat, side: THREE.FrontSide,
    })
  }
  return new THREE.MeshPhysicalMaterial({
    color: tint, metalness: 0, roughness: 0.03, transmission: 1, thickness: 0.9, ior: 1.52,
    attenuationColor: new THREE.Color(tint), attenuationDistance: 3.5, clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, envMapIntensity: 1.5, flatShading: flat, dispersion: quality === 'ultra' ? 0.25 : 0,
  })
}

export function makeLiquid(color: string, quality: Quality) {
  const c = new THREE.Color(color)
  return new THREE.MeshPhysicalMaterial({
    color: c, roughness: 0.12, metalness: 0, clearcoat: 0.6, sheen: 0.4, sheenColor: c.clone().offsetHSL(0, 0, 0.2),
    emissive: c, emissiveIntensity: quality === 'lite' ? 0.3 : 0.24, envMapIntensity: 0.9,
  })
}
