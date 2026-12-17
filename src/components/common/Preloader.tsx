import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { usePreload } from '@/store/preload'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { EASE_LUXE } from '@/animations/motion'

const LETTERS = ['N', 'O', 'I', 'R', 'É']
const MAX_WAIT_MS = 8000

/**
 * Brand preloader. Progress reflects real milestones (fonts, app shell, first 3D frame);
 * a safety timeout guarantees the site is never blocked by a slow GPU.
 */
export function Preloader() {
  const done = usePreload((s) => s.done)
  const needsScene = usePreload((s) => s.needsScene)
  const setRevealed = usePreload((s) => s.setRevealed)
  const reduced = usePrefersReducedMotion()
  const [shown, setShown] = useState(0)
  const [visible, setVisible] = useState(true)
  const [timedOut, setTimedOut] = useState(false)
  const shownRef = useRef(0)

  const steps = needsScene ? [done.fonts, done.app, done.scene] : [done.fonts, done.app]
  const target = timedOut ? 100 : (steps.filter(Boolean).length / steps.length) * 100

  useEffect(() => {
    document.getElementById('boot')?.remove()
    const t = window.setTimeout(() => setTimedOut(true), MAX_WAIT_MS)
    return () => window.clearTimeout(t)
  }, [])

  // Ease the displayed number toward the real target (time-based, so slow GPUs don't stall it).
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const cur = shownRef.current
      const next = reduced ? target : cur + (target - cur) * (1 - Math.exp(-dt * 5)) + dt * 20
      shownRef.current = Math.min(target, next)
      setShown(shownRef.current)
      if (shownRef.current < target) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, reduced])

  useEffect(() => {
    if (shown >= 100 && visible) {
      const t = window.setTimeout(() => setVisible(false), reduced ? 50 : 250)
      return () => window.clearTimeout(t)
    }
  }, [shown, visible, reduced])

  return (
    <AnimatePresence onExitComplete={setRevealed}>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-noir"
          exit={reduced ? { opacity: 0, transition: { duration: 0.2 } } : { clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.9, ease: EASE_LUXE } }}
          initial={{ clipPath: 'inset(0 0 0% 0)' }}
          role="progressbar"
          aria-label="Loading NOIRÉ"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(shown)}
          data-testid="preloader"
        >
          <div className="flex overflow-hidden font-serif text-5xl font-light tracking-[0.5em] text-ivory sm:text-7xl" aria-hidden="true">
            {LETTERS.map((l, i) => (
              <motion.span
                key={l}
                className="inline-block"
                initial={reduced ? false : { y: '110%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 + i * 0.09, duration: 1.1, ease: EASE_LUXE }}
              >
                {l}
              </motion.span>
            ))}
          </div>
          <div className="mt-10 w-56 sm:w-72">
            <div className="h-px w-full bg-line">
              <div className="h-px bg-gradient-to-r from-gold-deep via-gold-light to-gold" style={{ width: `${shown}%` }} />
            </div>
            <div className="mt-4 flex justify-between">
              <span className="label text-[0.6rem] text-stone">The art of leaving an impression</span>
              <span className="label text-[0.6rem] text-gold tabular-nums">{String(Math.round(shown)).padStart(3, '0')}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
