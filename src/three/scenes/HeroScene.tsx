import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { getProductById } from '@/data/products'
import { PerfumeBottle } from '../models/PerfumeBottle'
import { ShadowBlob } from '../models/ShadowBlob'
import { StudioEnvironment } from './StudioEnvironment'
import { Backdrop } from './Backdrop'
import { createWordmarkTexture, fontsReady } from '../materials/labelTexture'
import type { BottleInput } from '../controls/useBottleInput'
import type { Quality } from '../materials/materials'

export interface HeroSceneProps {
  quality: Quality
  reducedMotion: boolean
  input: React.RefObject<BottleInput>
  /** 0 → 1 as the hero scrolls out of view. */
  scroll: React.RefObject<number>
  active: boolean
  onReady: () => void
}

const HERO = getProductById('noire-oud')!

function Wordmark({ reducedMotion }: { reducedMotion: boolean }) {
  const tex = useMemo(() => createWordmarkTexture('NOIRÉ'), [])
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const { viewport, camera } = useThree()
  const z = -2.2
  const vp = viewport.getCurrentViewport(camera, [0, 0, z])
  const portrait = vp.width / vp.height < 0.8
  const width = Math.min(vp.width * (portrait ? 1.1 : 0.98), vp.height * 2.6)
  const y = portrait ? vp.height * 0.22 : vp.height * 0.08
  useEffect(() => () => tex.dispose(), [tex])
  useEffect(() => {
    if (!mat.current) return
    // Opaque cut-out (alphaTest) so the transmissive glass actually refracts the letters.
    if (reducedMotion) mat.current.color.setScalar(1)
    else gsap.fromTo(mat.current.color, { r: 0, g: 0, b: 0 }, { r: 1, g: 1, b: 1, duration: 2.4, delay: 0.5, ease: 'power2.inOut' })
  }, [reducedMotion])
  return (
    <mesh position={[0, y, z]}>
      <planeGeometry args={[width, width / 4]} />
      <meshBasicMaterial ref={mat} map={tex} alphaTest={0.35} alphaToCoverage toneMapped={false} color="#000" />
    </mesh>
  )
}

function Rig({ input, scroll, reducedMotion, onReady }: Omit<HeroSceneProps, 'quality' | 'active'>) {
  const bottle = useRef<THREE.Group>(null)
  const holder = useRef<THREE.Group>(null)
  const shadow = useRef<THREE.Mesh>(null)
  const intro = useRef({ y: reducedMotion ? 0 : -0.9, rot: reducedMotion ? 0 : -2.2, camZ: reducedMotion ? 0 : 3.5 })
  const frames = useRef(0)
  const readySent = useRef(false)
  const { size, camera } = useThree()
  const aspect = size.width / size.height
  const portrait = aspect < 0.8
  // Portrait screens: smaller bottle in the upper half so the headline below stays legible.
  const baseZ = portrait ? 14.5 : aspect < 1.2 ? 11 : size.width < 1100 ? 9.4 : 8.6
  const baseY = portrait ? 1.55 : aspect < 1.2 ? 0.6 : 0.05
  const lookY = portrait ? 0.15 : baseY * 0.6

  useEffect(() => {
    if (reducedMotion) return
    const tl = gsap.timeline({ delay: 0.15 })
    tl.to(intro.current, { camZ: 0, duration: 3, ease: 'expo.out' }, 0)
      .to(intro.current, { y: 0, duration: 2.6, ease: 'expo.out' }, 0.1)
      .to(intro.current, { rot: 0, duration: 3.2, ease: 'expo.out' }, 0)
    return () => { tl.kill() }
  }, [reducedMotion])

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const d = Math.min(dt, 0.05)
    const inp = input.current
    const s = scroll.current ?? 0
    if (!bottle.current || !holder.current) return

    // inertia on drag rotation
    if (!inp.drag.active) {
      inp.drag.rotation += inp.drag.velocity
      inp.drag.velocity *= Math.pow(0.9, d * 60)
    }
    const idle = reducedMotion ? 0 : Math.sin(t * 0.28) * 0.32
    const targetRotY = intro.current.rot + inp.drag.rotation + idle + inp.pointer.x * 0.35 + s * 1.4
    bottle.current.rotation.y = THREE.MathUtils.damp(bottle.current.rotation.y, targetRotY, 4, d)
    bottle.current.rotation.x = THREE.MathUtils.damp(bottle.current.rotation.x, -inp.pointer.y * 0.08, 3, d)
    bottle.current.rotation.z = THREE.MathUtils.damp(bottle.current.rotation.z, -inp.pointer.x * 0.04, 3, d)

    const float = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.07
    holder.current.position.y = baseY + intro.current.y + float + s * 1.1
    if (shadow.current) {
      const m = shadow.current.material as THREE.MeshBasicMaterial
      m.opacity = 0.7 - float * 2 - s * 0.6
    }

    // camera: entrance dolly + subtle mouse parallax
    const cx = inp.pointer.x * 0.35
    const cy = 0.3 + inp.pointer.y * 0.2
    camera.position.x = THREE.MathUtils.damp(camera.position.x, cx, 2.5, d)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, cy, 2.5, d)
    camera.position.z = baseZ + intro.current.camZ + s * 1.2
    camera.lookAt(0, lookY, 0)

    frames.current++
    if (!readySent.current && frames.current > 2) {
      readySent.current = true
      onReady()
    }
  })

  return (
    <>
      <group ref={holder}>
        <group ref={bottle}>
          <PerfumeBottle design={HERO.bottle} labelTitle="OUD" labelDetail="Extrait de Parfum · 100 ml" />
        </group>
      </group>
      <ShadowBlob ref={shadow} y={-1.2 + baseY} size={3} opacity={0.7} />
    </>
  )
}

function SceneContent(props: HeroSceneProps) {
  const [fonts, setFonts] = useState(false)
  useEffect(() => { fontsReady().then(() => setFonts(true)) }, [])
  const { quality } = props
  if (!fonts) return null
  return (
    <>
      <Backdrop z={-5} scale={40} glow="#2b2219" center={[0.5, 0.52]} />
      <StudioEnvironment />
      <Wordmark reducedMotion={props.reducedMotion} />
      <Rig {...props} />
      <Sparkles count={quality === 'lite' ? 28 : 70} scale={[9, 6, 4]} position={[0, 0.5, -0.5]} size={quality === 'lite' ? 2.5 : 3} speed={props.reducedMotion ? 0 : 0.25} opacity={0.7} color="#E4C98C" noise={0.6} />
    </>
  )
}

export default function HeroScene(props: HeroSceneProps) {
  const [dpr, setDpr] = useState<number>(props.quality === 'lite' ? 1.25 : Math.min(2, window.devicePixelRatio || 1))
  return (
    <Canvas
      frameloop={props.active ? 'always' : 'never'}
      dpr={dpr}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ position: [0, 0.3, 12], fov: 30, near: 0.1, far: 60 }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden="true"
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} flipflops={2} />
      <Suspense fallback={null}>
        <SceneContent {...props} />
      </Suspense>
    </Canvas>
  )
}
