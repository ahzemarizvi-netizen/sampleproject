import { NavLink, useLocation } from 'react-router'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { NAV_LINKS } from '@/data/site'
import { useScrolled } from '@/hooks/useScrolled'
import { useCartCount } from '@/store/cart'
import { useUI } from '@/store/ui'
import { cn } from '@/utils/cn'
import { MobileMenu } from './MobileMenu'

export function Header() {
  const scrolled = useScrolled(30)
  const { pathname } = useLocation()
  const count = useCartCount()
  const { menuOpen, setMenuOpen, setSearchOpen, setCartOpen } = useUI()
  const solid = scrolled || menuOpen || pathname !== '/'

  const iconBtn = 'relative grid h-11 w-11 place-items-center text-ivory transition-colors duration-300 hover:text-gold-light'

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter,height] duration-700 ease-[cubic-bezier(.22,1,.36,1)]',
          solid ? 'border-b border-line/80 bg-noir/85 backdrop-blur-xl' : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className={cn('container-luxe flex items-center justify-between transition-[height] duration-700', scrolled ? 'h-16' : 'h-20 md:h-24')}>
          <div className="flex items-center gap-2 lg:hidden">
            <button type="button" className={iconBtn} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={menuOpen ? 'x' : 'm'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.25 }}>
                  {menuOpen ? <X size={20} strokeWidth={1.4} /> : <Menu size={20} strokeWidth={1.4} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

          <Logo className="lg:mr-auto" onClick={() => setMenuOpen(false)} />

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-10">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className={({ isActive }) => cn('label group relative py-2 transition-colors duration-300 hover:text-gold-light', isActive ? 'text-gold-light' : 'text-ivory/85')}
                  >
                    {({ isActive }) => (
                      <>
                        {l.label}
                        <span className={cn('absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gold transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-x-100', isActive ? 'scale-x-100' : 'scale-x-0')} aria-hidden="true" />
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center lg:ml-auto lg:gap-1">
            <button type="button" className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Search fragrances">
              <Search size={19} strokeWidth={1.4} />
            </button>
            <NavLink to="/account" className={cn(iconBtn, 'hidden sm:grid')} aria-label="Account and wishlist">
              <User size={19} strokeWidth={1.4} />
            </NavLink>
            <button type="button" className={iconBtn} onClick={() => setCartOpen(true)} aria-label={`Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`} data-testid="bag-button">
              <ShoppingBag size={19} strokeWidth={1.4} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute top-1.5 right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[0.62rem] font-bold text-noir tabular-nums"
                    data-testid="bag-count"
                    aria-hidden="true"
                  >
                    <motion.span key={count} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3 }}>
                      {count}
                    </motion.span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu />
    </>
  )
}
