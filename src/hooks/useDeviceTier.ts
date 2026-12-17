import { useMemo } from 'react'
import { usePrefersReducedMotion } from './useMediaQuery'

export type DeviceTier = 'high' | 'low' | 'static'

let webglSupport: boolean | null = null
function hasWebGL() {
  if (webglSupport !== null) return webglSupport
  try {
    const canvas = document.createElement('canvas')
    webglSupport = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    webglSupport = false
  }
  return webglSupport
}

/**
 * Picks a 3D quality tier from coarse device signals.
 * - static: no WebGL, data-saver, or a forced ?3d=off → high-quality pre-rendered image
 * - low: few cores, low memory or small touch screens → cheaper materials and DPR
 * - high: everything on
 */
export function getDeviceTier(): DeviceTier {
  if (typeof window === 'undefined') return 'static'
  const params = new URLSearchParams(window.location.search)
  const forced = params.get('3d')
  if (forced === 'off') return 'static'
  if (forced === 'low') return 'low'
  if (forced === 'high') return 'high'
  if (!hasWebGL()) return 'static'
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return 'static'
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 8
  const coarse = window.matchMedia('(pointer: coarse)').matches
  if (cores <= 4 || memory <= 4 || (coarse && window.innerWidth < 768)) return 'low'
  return 'high'
}

export function useDeviceTier() {
  const reduced = usePrefersReducedMotion()
  const tier = useMemo(getDeviceTier, [])
  return { tier, reduced }
}
