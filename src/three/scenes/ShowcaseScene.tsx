import { Suspense, forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor, Sparkles } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import type { Product } from '@/types'
import { PerfumeBottle } from '../models/PerfumeBottle'
import { ShadowBlob } from '../models/ShadowBlob'
import { StudioEnvironment } from './StudioEnvironment'
import { Backdrop } from './Backdrop'
import { fontsReady } from '../materials/labelTexture'
import type { Quality } from '../materials/materials'

export interface ShowcaseHandle {
  zoom: (direction: 1 | -1) => void
  reset: () => void
}

export interface ShowcaseSceneProps {
  product: Product
  quality: Quality
  reducedMotion: boolean
  autoRotate: boolean
  active: boolean
  onInteract?: () => void
}

const MIN_DIST = 4.2
const MAX_DIST = 11
const HOME = new THREE.Vector3(0, 0.6, 7.6)

const Controls = forwardRef<ShowcaseHandle, { autoRotate: boolean; onInteract?: () => void }>(function Controls({ autoRotate, onInteract }, ref) {
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera } = useThree()
  const targetDist = useRef<number | null>(null)

  useImperativeHandle(ref, () => ({
    zoom: (direction) => {
      const dist = camera.position.distanceTo(controls.current?.target ?? new THREE.Vector3())
      targetDist.current = THREE.MathUtils.clamp(dist * (direction > 0 ? 0.8 : 1.25), MIN_DIST, MAX_DIST)
    },
    reset: () => {
      camera.position.copy(HOME)
      targetDist.current = null
      controls.current?.target.set(0, 0.05, 0)
      controls.current?.update()
    },
  }))

  useFrame((_, dt) => {
    const c = controls.current
    if (!c || targetDist.current == null) return
    const dir = camera.position.clone().sub(c.target)
    const dist = dir.length()
    const next = THREE.MathUtils.damp(dist, targetDist.current, 8, dt)
    camera.position.copy(c.target).add(dir.setLength(next))
    c.update()
    if (Math.abs(next - targetDist.current) < 0.01) targetDist.current = null
  })

  return (
    <OrbitControls
      ref={controls}
      target={[0, 0.05, 0]}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={MIN_DIST}
      maxDistance={MAX_DIST}
      minPolarAngle={Math.PI * 0.28}
      maxPolarAngle={Math.PI * 0.62}
      autoRotate={autoRotate}
      autoRotateSpeed={0.8}
      rotateSpeed={0.7}
      zoomSpeed={0.6}
      onStart={() => { targetDist.current = null; onInteract?.() }}
    />
  )
})

function Bottle({ product, quality, reducedMotion }: { product: Product; quality: Quality; reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null)
  const appear = useRef(0)
  useEffect(() => { appear.current = reducedMotion ? 1 : 0 }, [product.id, reducedMotion])
  useFrame((state, dt) => {
    if (!group.current) return
    appear.current = Math.min(1, appear.current + dt * 1.4)
    const e = 1 - Math.pow(1 - appear.current, 3)
    group.current.position.y = (1 - e) * -0.4 + (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.9) * 0.04)
    group.current.scale.setScalar(0.92 + e * 0.08)
  })
  const title = product.name.replace(/^NOIRÉ\s*/, '') || product.name
  return (
    <group ref={group}>
      <PerfumeBottle key={product.id} design={product.bottle} labelTitle={title} labelDetail={`${product.concentration} · 100 ml`} quality={quality} />
    </group>
  )
}

function Content({ product, quality, reducedMotion }: Pick<ShowcaseSceneProps, 'product' | 'quality' | 'reducedMotion'>) {
  const [fonts, setFonts] = useState(false)
  useEffect(() => { fontsReady().then(() => setFonts(true)) }, [])
  if (!fonts) return null
  return (
    <>
      <Backdrop z={-6} scale={44} glow="#2a2118" />
      <StudioEnvironment />
      <Bottle product={product} quality={quality} reducedMotion={reducedMotion} />
      <ShadowBlob y={-1.12} size={3} opacity={0.8} />
      <Sparkles count={quality === 'lite' ? 18 : 40} scale={[7, 5, 5]} size={2.4} speed={reducedMotion ? 0 : 0.2} color="#E4C98C" opacity={0.55} />
    </>
  )
}

const ShowcaseScene = forwardRef<ShowcaseHandle, ShowcaseSceneProps>(function ShowcaseScene({ product, quality, reducedMotion, autoRotate, active, onInteract }, ref) {
  const [dpr, setDpr] = useState(quality === 'lite' ? 1.25 : Math.min(2, window.devicePixelRatio || 1))
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ position: HOME.toArray() as [number, number, number], fov: 30, near: 0.1, far: 80 }}
      style={{ touchAction: 'none' }}
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} flipflops={2} />
      <Suspense fallback={null}>
        <Content product={product} quality={quality} reducedMotion={reducedMotion} />
        <Controls ref={ref} autoRotate={autoRotate && !reducedMotion} onInteract={onInteract} />
      </Suspense>
    </Canvas>
  )
})

export default ShowcaseScene
