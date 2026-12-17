import { forwardRef, useEffect, useMemo } from 'react'
import * as THREE from 'three'

/** Cheap soft contact shadow / glow (a radial gradient quad) instead of a realtime shadow pass. */
export const ShadowBlob = forwardRef<THREE.Mesh, { y: number; size?: number; opacity?: number; color?: string }>(function ShadowBlob({ y, size = 3, opacity = 0.75, color = '#000' }, ref) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const ctx = c.getContext('2d')!
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.45)')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 128, 128)
    return new THREE.CanvasTexture(c)
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh ref={ref} position={[0, y, 0]} rotation-x={-Math.PI / 2} renderOrder={-1}>
      <planeGeometry args={[size, size * 0.55]} />
      <meshBasicMaterial color={color} alphaMap={tex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  )
})
