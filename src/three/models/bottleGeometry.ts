import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { BottleShape } from '@/types'

export interface LabelSpec {
  kind: 'plane' | 'curved'
  width: number
  height: number
  /** Plane: z position. Curved: radius. */
  depth: number
  y: number
}

export interface CapSpec {
  kind: 'block' | 'disc' | 'octagon' | 'slim'
  width: number
  height: number
  depth: number
}

export interface BottleParts {
  glass: THREE.BufferGeometry
  liquid: THREE.BufferGeometry
  /** Non-uniform scale applied to body + liquid + label (used for flattened shapes). */
  bodyScale: [number, number, number]
  /** Rotation around Y applied to glass + liquid (to face a flat facet forward). */
  bodyRotationY: number
  bodyTop: number
  bodyBottom: number
  neckRadius: number
  label: LabelSpec
  cap: CapSpec
  flat: boolean
}

function lathe(points: [number, number][], segments = 72) {
  const g = new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), segments)
  g.computeVertexNormals()
  return g
}

/** Spheroid profile for the orb bottle; `cut` truncates the top (used for the liquid fill line). */
function spheroidProfile(rx: number, ry: number, flatBottom: number, topRadius: number, cut?: number): [number, number][] {
  const pts: [number, number][] = [[0, flatBottom]]
  const tStart = Math.asin(Math.max(-1, flatBottom / ry))
  const tEnd = Math.acos(Math.min(1, topRadius / rx))
  const steps = 40
  for (let i = 0; i <= steps; i++) {
    const t = tStart + ((tEnd - tStart) * i) / steps
    const y = ry * Math.sin(t)
    if (cut !== undefined && y > cut) {
      const tc = Math.asin(cut / ry)
      pts.push([rx * Math.cos(tc), cut])
      break
    }
    pts.push([rx * Math.cos(t), y])
  }
  pts.push([0, pts[pts.length - 1][1]])
  return pts
}

/** Rounded column profile (bottom bevel + shoulder curve). */
function columnProfile(r: number, bottom: number, top: number, neck: number, bevel: number, shoulder: number): [number, number][] {
  const pts: [number, number][] = [[0, bottom], [r - bevel, bottom]]
  for (let i = 1; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * (Math.PI / 2)
    pts.push([r - bevel + bevel * Math.cos(a), bottom + bevel + bevel * Math.sin(a)])
  }
  pts.push([r, top - shoulder])
  for (let i = 1; i <= 14; i++) {
    const a = (i / 14) * (Math.PI / 2)
    pts.push([neck + (r - neck) * Math.cos(a), top - shoulder + shoulder * Math.sin(a)])
  }
  pts.push([0, top])
  return pts
}

const cache = new Map<BottleShape, BottleParts>()

/** Builds (and caches) the procedural geometry for a bottle shape. */
export function getBottleParts(shape: BottleShape): BottleParts {
  const hit = cache.get(shape)
  if (hit) return hit
  let parts: BottleParts
  switch (shape) {
    case 'orb': {
      const glass = lathe(spheroidProfile(1.0, 0.82, -0.7, 0.2))
      const liquid = lathe(spheroidProfile(0.86, 0.68, -0.54, 0.1, 0.38))
      parts = { glass, liquid, bodyScale: [1, 1, 0.64], bodyRotationY: 0, bodyTop: 0.8, bodyBottom: -0.7, neckRadius: 0.17, label: { kind: 'curved', width: 0.62, height: 0.34, depth: 1.012, y: -0.02 }, cap: { kind: 'disc', width: 0.36, height: 0.5, depth: 0.36 }, flat: false }
      break
    }
    case 'facet': {
      const glass = new THREE.CylinderGeometry(0.9, 0.9, 1.84, 8, 1)
      const liquid = new THREE.CylinderGeometry(0.76, 0.76, 1.32, 8, 1)
      liquid.translate(0, -0.08, 0)
      parts = { glass, liquid, bodyScale: [1, 1, 0.62], bodyRotationY: Math.PI / 8, bodyTop: 0.92, bodyBottom: -0.92, neckRadius: 0.17, label: { kind: 'plane', width: 0.6, height: 0.32, depth: 0.9 * Math.cos(Math.PI / 8) + 0.004, y: 0 }, cap: { kind: 'octagon', width: 0.42, height: 0.62, depth: 0.42 }, flat: true }
      break
    }
    case 'column': {
      const glass = lathe(columnProfile(0.6, -1.12, 1.08, 0.17, 0.06, 0.26))
      const liquid = lathe(columnProfile(0.5, -0.9, 0.56, 0.4, 0.05, 0.08))
      parts = { glass, liquid, bodyScale: [1, 1, 1], bodyRotationY: 0, bodyTop: 1.08, bodyBottom: -1.12, neckRadius: 0.15, label: { kind: 'curved', width: 0.62, height: 0.36, depth: 0.606, y: -0.12 }, cap: { kind: 'slim', width: 0.3, height: 0.86, depth: 0.3 }, flat: false }
      break
    }
    case 'monolith':
    default: {
      const glass = new RoundedBoxGeometry(1.5, 1.86, 0.86, 6, 0.12)
      const liquid = new RoundedBoxGeometry(1.26, 1.36, 0.62, 4, 0.08)
      liquid.translate(0, -0.06, 0)
      parts = { glass, liquid, bodyScale: [1, 1, 1], bodyRotationY: 0, bodyTop: 0.93, bodyBottom: -0.93, neckRadius: 0.17, label: { kind: 'plane', width: 0.88, height: 0.44, depth: 0.432, y: -0.02 }, cap: { kind: 'block', width: 0.7, height: 0.62, depth: 0.7 }, flat: false }
    }
  }
  cache.set(shape, parts)
  return parts
}

/** Cap geometries are shared across instances. */
const capCache = new Map<string, THREE.BufferGeometry>()
export function getCapGeometry(cap: CapSpec) {
  const key = `${cap.kind}-${cap.width}-${cap.height}`
  const hit = capCache.get(key)
  if (hit) return hit
  let g: THREE.BufferGeometry
  switch (cap.kind) {
    case 'disc':
      g = lathe(columnProfile(cap.width, -cap.height / 2, cap.height / 2, 0.02, 0.03, cap.width * 0.9), 64)
      break
    case 'octagon':
      g = new THREE.CylinderGeometry(cap.width * 0.86, cap.width, cap.height, 8, 1)
      g.rotateY(Math.PI / 8)
      break
    case 'slim':
      g = lathe(columnProfile(cap.width, -cap.height / 2, cap.height / 2, 0.05, 0.02, 0.06), 48)
      break
    case 'block':
    default:
      g = new RoundedBoxGeometry(cap.width, cap.height, cap.depth, 4, 0.04)
  }
  capCache.set(key, g)
  return g
}
