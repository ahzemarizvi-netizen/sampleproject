import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { ScrollTrigger } from '@/animations/gsap'

/** Scrolls to top (or to a #hash) on navigation and refreshes ScrollTrigger measurements. */
export function ScrollManager() {
  const { pathname, hash } = useLocation()
  useLayoutEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 400)
    return () => window.clearTimeout(t)
  }, [pathname])
  return null
}
