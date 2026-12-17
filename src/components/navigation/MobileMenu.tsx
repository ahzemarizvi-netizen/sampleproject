import { AnimatePresence, motion } from 'framer-motion'
import { NavLink } from 'react-router'
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { NAV_LINKS, SOCIAL_LINKS } from '@/data/site'
import { useUI } from '@/store/ui'
import { useOverlay } from '@/hooks/useOverlay'
import { EASE_LUXE } from '@/animations/motion'
import { cn } from '@/utils/cn'

export function MobileMenu() {
  const open = useUI((s) => s.menuOpen)
  const setOpen = useUI((s) => s.setMenuOpen)
  const ref = useOverlay<HTMLDivElement>(open, () => setOpen(false), { trapFocus: false })
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname, setOpen])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-x-0 top-0 bottom-0 z-40 flex flex-col bg-noir pt-24 lg:hidden"
          initial={{ clipPath: 'inset(0 0 100% 0)' }}
          animate={{ clipPath: 'inset(0 0 0% 0)', transition: { duration: 0.7, ease: EASE_LUXE } }}
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.5, ease: EASE_LUXE } }}
        >
          <nav aria-label="Mobile" className="container-luxe flex-1 overflow-y-auto">
            <ul className="border-t border-line">
              {[...NAV_LINKS, { label: 'Account & Wishlist', to: '/account' }].map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15 + i * 0.06, duration: 0.6, ease: EASE_LUXE } }} className="border-b border-line">
                  <NavLink to={l.to} end={l.to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => cn('flex items-baseline justify-between py-5 font-serif text-4xl transition-colors', isActive ? 'text-gold-light' : 'text-ivory hover:text-gold-light')}>
                    {l.label}
                    <span className="label text-stone">0{i + 1}</span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </nav>
          <div className="container-luxe flex flex-wrap gap-x-6 gap-y-2 py-8 text-stone">
            {SOCIAL_LINKS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer noopener" className="label hover:text-gold-light">
                {s.label}
              </a>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
