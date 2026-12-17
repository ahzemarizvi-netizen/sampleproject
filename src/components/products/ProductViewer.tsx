import { Suspense, lazy, useRef, useState } from 'react'
import { Minus, Pause, Play, Plus, RotateCcw, Move3d } from 'lucide-react'
import type { Product } from '@/types'
import { useDeviceTier } from '@/hooks/useDeviceTier'
import { useInViewOnce, useIsVisible } from '@/hooks/useInView'
import type { ShowcaseHandle } from '@/three/scenes/ShowcaseScene'
import { ProductImage } from '@/components/common/ProductImage'
import { cn } from '@/utils/cn'

const ShowcaseScene = lazy(() => import('@/three/scenes/ShowcaseScene'))

/**
 * Interactive 3D product viewer: lazy-loads the WebGL scene only when near the viewport,
 * pauses rendering offscreen, and falls back to pre-rendered photography on low-capability devices.
 */
export function ProductViewer({ product, className }: { product: Product; className?: string }) {
  const { tier, reduced } = useDeviceTier()
  const [wrapRef, near] = useInViewOnce<HTMLDivElement>('300px')
  const visible = useIsVisible(wrapRef)
  const scene = useRef<ShowcaseHandle>(null)
  const [autoRotate, setAutoRotate] = useState(!reduced)
  const use3D = tier !== 'static'

  const btn = 'grid h-11 w-11 place-items-center border border-line bg-noir/70 text-stone backdrop-blur transition-colors hover:border-gold hover:text-gold-light'

  return (
    <div
      ref={wrapRef}
      className={cn('group relative aspect-[4/5] w-full overflow-hidden bg-noir-2', className)}
      onWheelCapture={(e) => {
        // Keep page scrolling natural: only Ctrl/⌘ + wheel zooms the bottle.
        if (!e.ctrlKey && !e.metaKey) e.stopPropagation()
      }}
      role="region"
      aria-label={`Interactive 3D view of ${product.name}`}
    >
      <div className="absolute inset-0">
        <ProductImage product={product} sizes="(min-width: 1024px) 50vw, 100vw" priority alt={`${product.name} bottle`} />
      </div>
      {use3D && near && (
        <Suspense fallback={null}>
          <div className="absolute inset-0 animate-[fadeIn_1s_ease_forwards]" data-testid="showcase-canvas">
            <ShowcaseScene ref={scene} product={product} quality={tier === 'high' ? 'standard' : 'lite'} reducedMotion={reduced} autoRotate={autoRotate} active={visible} onInteract={() => setAutoRotate(false)} />
          </div>
        </Suspense>
      )}

      {use3D && (
        <>
          <p className="label pointer-events-none absolute top-5 left-5 flex items-center gap-2 text-stone">
            <Move3d size={14} className="text-gold" aria-hidden="true" /> Drag to rotate · Pinch or Ctrl + scroll to zoom
          </p>
          <div className="absolute right-4 bottom-4 flex flex-col gap-2" role="group" aria-label="3D view controls">
            <button type="button" className={btn} onClick={() => scene.current?.zoom(1)} aria-label="Zoom in">
              <Plus size={16} aria-hidden="true" />
            </button>
            <button type="button" className={btn} onClick={() => scene.current?.zoom(-1)} aria-label="Zoom out">
              <Minus size={16} aria-hidden="true" />
            </button>
            <button type="button" className={btn} onClick={() => setAutoRotate((v) => !v)} aria-label={autoRotate ? 'Pause rotation' : 'Start rotation'} aria-pressed={autoRotate}>
              {autoRotate ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
            </button>
            <button type="button" className={btn} onClick={() => scene.current?.reset()} aria-label="Reset view">
              <RotateCcw size={15} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
