import type { Transition, Variants } from 'framer-motion'

export const EASE_LUXE = [0.22, 1, 0.36, 1] as const

export const springSoft: Transition = { type: 'spring', stiffness: 260, damping: 30 }

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_LUXE } },
}

export const drawerRight: Variants = {
  hidden: { x: '100%' },
  show: { x: 0, transition: { duration: 0.6, ease: EASE_LUXE } },
  exit: { x: '100%', transition: { duration: 0.45, ease: EASE_LUXE } },
}

export const backdrop: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4 } },
  exit: { opacity: 0, transition: { duration: 0.3 } },
}

export const modalPop: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.55, ease: EASE_LUXE } },
  exit: { opacity: 0, y: 20, transition: { duration: 0.3 } },
}

export const pageTransition: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.6, ease: EASE_LUXE } },
  exit: { opacity: 0, transition: { duration: 0.25 } },
}
