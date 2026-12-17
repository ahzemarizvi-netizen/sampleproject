import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/** Studio sweep backdrop: warm radial falloff into deep black, rendered in-scene so glass refracts it. */
export function Backdrop({ z = -4, scale = 22, glow = '#2a2218', edge = '#080808', center = [0.5, 0.42] as [number, number] }: { z?: number; scale?: number; glow?: string; edge?: string; center?: [number, number] }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(512 * center[0], 512 * (1 - center[1]), 0, 256, 256, 340)
    g.addColorStop(0, glow)
    g.addColorStop(0.55, '#100e0c')
    g.addColorStop(1, edge)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [glow, edge, center])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh position={[0, 0, z]}>
      <planeGeometry args={[scale, scale]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
}
