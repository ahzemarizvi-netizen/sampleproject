import { useEffect, useRef } from 'react'

export interface BottleInput {
  /** Normalised pointer position (-1..1), for parallax. */
  pointer: { x: number; y: number }
  /** Accumulated drag rotation (radians) and current angular velocity. */
  drag: { rotation: number; velocity: number; active: boolean }
}

/**
 * Pointer parallax (mouse) + drag-to-rotate with inertia (mouse & touch) for a DOM element
 * hosting a canvas. Vertical page scrolling on touch stays native (touch-action: pan-y).
 */
export function useBottleInput(target: React.RefObject<HTMLElement | null>, enabled = true) {
  const input = useRef<BottleInput>({ pointer: { x: 0, y: 0 }, drag: { rotation: 0, velocity: 0, active: false } })

  useEffect(() => {
    const el = target.current
    if (!el || !enabled) return
    const state = input.current
    let lastX = 0
    let lastT = 0
    let pointerId: number | null = null

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
        state.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
      }
      if (pointerId !== e.pointerId) return
      const now = performance.now()
      const dx = e.clientX - lastX
      const delta = (dx / Math.max(320, el.clientWidth)) * Math.PI * 1.6
      state.drag.rotation += delta
      state.drag.velocity = delta / Math.max(1, now - lastT) * 16
      lastX = e.clientX
      lastT = now
    }
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a,button,input')) return
      pointerId = e.pointerId
      lastX = e.clientX
      lastT = performance.now()
      state.drag.active = true
      state.drag.velocity = 0
      el.style.cursor = 'grabbing'
    }
    const onUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return
      pointerId = null
      state.drag.active = false
      el.style.cursor = ''
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [target, enabled])

  return input
}
