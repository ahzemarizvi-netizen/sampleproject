import { AnimatePresence, motion } from 'framer-motion'
import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { ShoppingBag, X } from 'lucide-react'
import { useCart, getTotals } from '@/store/cart'
import { useUI } from '@/store/ui'
import { useOverlay } from '@/hooks/useOverlay'
import { backdrop, drawerRight } from '@/animations/motion'
import { ButtonLink } from '@/components/common/Button'
import { CartLineItem } from './CartLineItem'
import { CartSummary, FreeShippingMeter } from './CartSummary'

export function CartDrawer() {
  const open = useUI((s) => s.cartOpen)
  const setOpen = useUI((s) => s.setCartOpen)
  const items = useCart((s) => s.items)
  const close = () => setOpen(false)
  const ref = useOverlay<HTMLDivElement>(open, close)
  const { lines, count } = getTotals(items)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname, setOpen])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60]" initial="hidden" animate="show" exit="exit">
          <motion.div variants={backdrop} className="absolute inset-0 bg-noir/70 backdrop-blur-sm" onClick={close} aria-hidden="true" />
          <motion.aside
            ref={ref}
            variants={drawerRight}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="absolute top-0 right-0 bottom-0 flex w-full max-w-md flex-col border-l border-line bg-noir-2"
            data-testid="cart-drawer"
          >
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 id="cart-title" className="font-serif text-3xl">
                Your bag <span className="ml-1 align-super font-sans text-xs text-gold">{count}</span>
              </h2>
              <button type="button" onClick={close} className="grid h-11 w-11 place-items-center text-stone hover:text-ivory" aria-label="Close bag">
                <X size={20} />
              </button>
            </header>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <ShoppingBag size={36} strokeWidth={1} className="text-gold" aria-hidden="true" />
                <p className="mt-6 font-serif text-3xl">Your bag is empty</p>
                <p className="mt-3 text-sm text-stone">Discover a fragrance that leaves an impression.</p>
                <ButtonLink to="/collections" variant="outline" className="mt-8" onClick={close}>Explore the collection</ButtonLink>
              </div>
            ) : (
              <>
                <div className="px-6 pt-4"><FreeShippingMeter items={items} /></div>
                <ul className="flex-1 overflow-y-auto px-6" aria-label="Items in your bag">
                  <AnimatePresence initial={false}>
                    {lines.map((l) => <CartLineItem key={l.key} line={l} onNavigate={close} />)}
                  </AnimatePresence>
                </ul>
                <footer className="border-t border-line px-6 py-6">
                  <CartSummary items={items} showShippingNote={false} />
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <ButtonLink to="/cart" variant="outline" onClick={close}>View bag</ButtonLink>
                    <ButtonLink to="/checkout" onClick={close}>Checkout</ButtonLink>
                  </div>
                  <p className="mt-4 text-center text-[0.7rem] text-stone">Demo store · no payment is taken</p>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
