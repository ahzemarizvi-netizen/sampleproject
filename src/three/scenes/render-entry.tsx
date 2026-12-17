/**
 * DEV-ONLY asset renderer. Used by `npm run render:assets` (scripts/render-assets.mjs) to produce
 * consistent, original product photography from the procedural 3D bottles. Not part of the production build.
 */
import { createRoot } from 'react-dom/client'
import { Canvas, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { useEffect, useState } from 'react'
import * as THREE from 'three'
import '@fontsource/cormorant-garamond/latin-300.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource-variable/manrope'
import { PRODUCTS, getProductById } from '@/data/products'
import { PerfumeBottle } from '../models/PerfumeBottle'
import { ShadowBlob } from '../models/ShadowBlob'
import { StudioEnvironment } from './StudioEnvironment'
import { Backdrop } from './Backdrop'
import { fontsReady } from '../materials/labelTexture'
import type { Product } from '@/types'

declare global {
  interface Window {
    __capture?: (type: string, quality: number, width: number) => string
    __ready?: boolean
  }
}

const params = new URLSearchParams(location.search)
const scene = params.get('scene') ?? 'product'
const W = Number(params.get('w') ?? 1200)
const H = Number(params.get('h') ?? 1500)

const label = (p: Product) => ({ labelTitle: p.name.replace(/^NOIRÉ\s*/, '') || 'OUD', labelDetail: `${p.concentration} · 100 ml` })

function Capture() {
  const { gl, scene: s, camera } = useThree()
  useEffect(() => {
    window.__capture = (type, quality, width) => {
      gl.render(s, camera)
      const src = gl.domElement
      const out = document.createElement('canvas')
      out.width = width
      out.height = Math.round((width * src.height) / src.width)
      const ctx = out.getContext('2d')!
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(src, 0, 0, out.width, out.height)
      return out.toDataURL(type, quality)
    }
    let frames = 0
    const tick = () => {
      frames++
      if (frames > 20) window.__ready = true
      else requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [gl, s, camera])
  return null
}

function ProductShot({ product, angle }: { product: Product; angle: number }) {
  return (
    <>
      <Backdrop />
      <group rotation-y={angle} position={[0, -0.1, 0]}>
        <PerfumeBottle design={product.bottle} {...label(product)} quality="standard" />
      </group>
      <ShadowBlob y={-1.21} size={2.6} opacity={0.75} />
    </>
  )
}

function GroupShot() {
  const picks = ['velvet-noir', 'noire-oud', 'golden-elixir'].map((id) => getProductById(id)!)
  const pos: [number, number, number][] = [[-1.9, 0, -1.2], [0, 0, 0], [1.9, -0.18, -0.9]]
  return (
    <>
      <Backdrop glow="#2e2417" scale={30} z={-6} />
      {picks.map((p, i) => (
        <group key={p.id} position={pos[i]} rotation-y={[-0.35, 0.08, 0.4][i]}>
          <PerfumeBottle design={p.bottle} {...label(p)} />
          <ShadowBlob y={-1.11} size={3} opacity={0.85} />
        </group>
      ))}
    </>
  )
}

function MacroShot() {
  const p = getProductById('golden-elixir')!
  return (
    <>
      <Backdrop glow="#3a2a12" />
      <group rotation-y={-0.5} rotation-z={0.12} position={[0.2, -0.6, 0]}>
        <PerfumeBottle design={p.bottle} {...label(p)} />
      </group>
      <Sparkles count={80} scale={[6, 4, 3]} size={4} speed={0} color="#E4C98C" opacity={0.8} />
    </>
  )
}

function SmokeShot() {
  const p = getProductById('noire-oud')!
  return (
    <>
      <Backdrop glow="#1d1812" center={[0.35, 0.6]} />
      <group rotation-y={0.55} position={[0.55, -0.15, 0]}>
        <PerfumeBottle design={p.bottle} {...label(p)} />
      </group>
      <ShadowBlob y={-1.26} size={3} opacity={0.9} />
      <Sparkles count={140} scale={[8, 5, 4]} size={2.5} speed={0} color="#C6A15B" opacity={0.6} />
    </>
  )
}

function App() {
  const [ready, setReady] = useState(false)
  useEffect(() => { fontsReady().then(() => setReady(true)) }, [])
  if (!ready) return null
  const product = getProductById(params.get('id') ?? 'noire-oud') ?? PRODUCTS[0]
  const angle = Number(params.get('angle') ?? 0)
  const camZ = Number(params.get('z') ?? (scene === 'group' ? 7.3 : scene === 'macro' ? 4.4 : 7.4))
  const fov = 30
  return (
    <div style={{ width: W / 2, height: H / 2 }}>
      <Canvas
        dpr={2}
        gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        camera={{ position: [0, scene === 'product' ? 0.25 : 0.4, camZ], fov }}
        onCreated={({ camera }) => camera.lookAt(0, scene === 'product' ? 0.1 : 0, 0)}
      >
        <StudioEnvironment />
        {scene === 'product' && <ProductShot product={product} angle={angle} />}
        {scene === 'group' && <GroupShot />}
        {scene === 'macro' && <MacroShot />}
        {scene === 'smoke' && <SmokeShot />}
        <Capture />
      </Canvas>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
