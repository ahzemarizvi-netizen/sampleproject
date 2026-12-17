import { AnimatePresence } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { ButtonLink } from '@/components/common/Button'
import { DemoNotice } from '@/components/common/DemoNotice'
import { CartLineItem } from '@/components/cart/CartLineItem'
import { CartSummary, FreeShippingMeter } from '@/components/cart/CartSummary'
import { ProductCard } from '@/components/products/ProductCard'
import { useCart, getTotals } from '@/store/cart'
import { PRODUCTS } from '@/data/products'

export default function CartPage() {
  const items = useCart((s) => s.items)
  const clear = useCart((s) => s.clear)
  const { lines } = getTotals(items)
  const suggestions = PRODUCTS.filter((p) => !items.some((i) => i.productId === p.id)).slice(0, 4)

  return (
    <>
      <Seo title="Your Bag" description="Review the fragrances in your NOIRÉ shopping bag." noindex />
      <PageHeader eyebrow="Shopping bag" title="Your bag" crumbs={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
      <section className="container-luxe py-14 md:py-20">
        {lines.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center" data-testid="cart-empty">
            <ShoppingBag size={40} strokeWidth={1} className="text-gold" aria-hidden="true" />
            <h2 className="mt-6 font-serif text-4xl">Your bag is empty</h2>
            <p className="mt-3 text-stone">Begin with our Signature Collection.</p>
            <ButtonLink to="/collections" className="mt-8">Explore the collection</ButtonLink>
          </div>
        ) : (
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <FreeShippingMeter items={items} className="mb-4" />
              <ul aria-label="Items in your bag" className="border-t border-line">
                <AnimatePresence initial={false}>{lines.map((l) => <CartLineItem key={l.key} line={l} size="lg" />)}</AnimatePresence>
              </ul>
              <button type="button" onClick={clear} className="label mt-6 text-stone hover:text-danger">Empty bag</button>
            </div>
            <aside className="lg:col-span-4 lg:col-start-9" aria-labelledby="summary-title">
              <div className="border border-line bg-noir-2 p-6 lg:sticky lg:top-28 sm:p-8">
                <h2 id="summary-title" className="font-serif text-3xl">Summary</h2>
                <CartSummary items={items} className="mt-6" />
                <ButtonLink to="/checkout" size="lg" className="mt-8 w-full" data-testid="to-checkout">Proceed to checkout</ButtonLink>
                <DemoNotice className="mt-6">This is a demonstration store. Checkout does not take payment or ship products.</DemoNotice>
              </div>
            </aside>
          </div>
        )}
      </section>
      {suggestions.length > 0 && (
        <section className="border-t border-line py-20" aria-labelledby="suggest-title">
          <div className="container-luxe">
            <h2 id="suggest-title" className="heading-md mb-10">Complete the ritual</h2>
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 xs:grid-cols-2 lg:grid-cols-4">
              {suggestions.map((p, i) => <ProductCard key={p.id} product={p} index={i} showSizes={false} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
