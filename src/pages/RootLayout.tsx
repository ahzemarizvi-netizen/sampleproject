import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import { Header } from '@/components/navigation/Header'
import { Footer } from '@/components/navigation/Footer'
import { SearchOverlay } from '@/components/navigation/SearchOverlay'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { QuickView } from '@/components/products/QuickView'
import { Preloader } from '@/components/common/Preloader'
import { Toaster } from '@/components/common/Toaster'
import { ScrollManager } from '@/components/common/ScrollManager'
import { usePreload } from '@/store/preload'
import { pageTransition } from '@/animations/motion'

export function RootLayout() {
  const location = useLocation()
  const complete = usePreload((s) => s.complete)
  useEffect(() => complete('app'), [complete])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="label fixed top-3 left-3 z-[110] -translate-y-24 bg-gold px-4 py-3 text-noir transition-transform focus:translate-y-0">
        Skip to content
      </a>
      <Preloader />
      <ScrollManager />
      <Header />
      <AnimatePresence mode="wait">
        <motion.main key={location.pathname} id="main" tabIndex={-1} className="flex min-h-[70vh] flex-col outline-none" variants={pageTransition} initial="hidden" animate="show" exit="exit">
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <QuickView />
      <Toaster />
    </MotionConfig>
  )
}
