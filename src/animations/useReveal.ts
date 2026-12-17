import { useLayoutEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from './gsap'

interface RevealOptions {
  /** CSS selector (inside the container) for elements to stagger. Defaults to `[data-reveal]`. */
  selector?: string
  y?: number
  stagger?: number
  start?: string
  delay?: number
}

/**
 * GSAP + ScrollTrigger scroll reveal. Elements start visible in the HTML (no-JS / reduced-motion
 * friendly); GSAP only animates them in when motion is allowed.
 */
export function useReveal<T extends HTMLElement>({ selector = '[data-reveal]', y = 40, stagger = 0.12, start = 'top 82%', delay = 0 }: RevealOptions = {}) {
  const ref = useRef<T>(null)
  useLayoutEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const targets = root.querySelectorAll<HTMLElement>(selector)
      if (!targets.length) return
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration: 1.1,
        stagger,
        delay,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start, once: true },
      })
      root.querySelectorAll<HTMLElement>('[data-reveal-line]').forEach((line) => {
        gsap.from(line, { scaleX: 0, transformOrigin: 'left center', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: line, start: 'top 90%', once: true } })
      })
      root.querySelectorAll<HTMLElement>('[data-split]').forEach((heading) => {
        gsap.from(heading.querySelectorAll('.split-word > span'), {
          yPercent: 110,
          duration: 1.2,
          stagger: 0.06,
          ease: 'expo.out',
          scrollTrigger: { trigger: heading, start: 'top 85%', once: true },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [selector, y, stagger, start, delay])
  return ref
}
