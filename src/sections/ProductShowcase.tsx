import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { SIGNATURE_PRODUCTS } from '@/data/products'
import { ProductViewer } from '@/components/products/ProductViewer'
import { NotesPyramid } from '@/components/products/NotesPyramid'
import { SizeSelector } from '@/components/common/SizeSelector'
import { QuantityStepper } from '@/components/common/QuantityStepper'
import { Button } from '@/components/common/Button'
import { StarRating } from '@/components/common/StarRating'
import { SplitHeading } from '@/components/common/SplitHeading'
import { useAddToCart } from '@/hooks/useAddToCart'
import { useReveal } from '@/animations/useReveal'
import { EASE_LUXE } from '@/animations/motion'
import { formatPrice } from '@/utils/money'
import { cn } from '@/utils/cn'

export function ProductShowcase() {
  const ref = useReveal<HTMLElement>()
  const [index, setIndex] = useState(0)
  const product = SIGNATURE_PRODUCTS[index]
  const [ml, setMl] = useState(product.sizes[1].ml)
  const [qty, setQty] = useState(1)
  const addToCart = useAddToCart()
  const size = product.sizes.find((s) => s.ml === ml) ?? product.sizes[0]

  const select = (i: number) => {
    setIndex(i)
    setMl(SIGNATURE_PRODUCTS[i].sizes[SIGNATURE_PRODUCTS[i].sizes.length - 1].ml)
    setQty(1)
  }

  return (
    <section ref={ref} className="relative border-y border-line bg-noir-2 py-24 md:py-32" aria-labelledby="showcase-title" id="showcase">
      <div className="container-luxe grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7" data-reveal>
          <ProductViewer product={product} className="lg:aspect-[5/5.4]" />
        </div>

        <div className="flex flex-col lg:col-span-5">
          <p className="eyebrow mb-5" data-reveal>In the atelier — 3D</p>
          <SplitHeading text="Turn it in your hands." className="heading-lg" />
          <div id="showcase-title" className="sr-only">Interactive 3D product showcase</div>

          <div className="mt-8 flex gap-2" role="tablist" aria-label="Choose a fragrance" data-reveal>
            {SIGNATURE_PRODUCTS.map((p, i) => (
              <button
                key={p.id}
                role="tab"
                type="button"
                aria-selected={i === index}
                aria-controls="showcase-panel"
                onClick={() => select(i)}
                className={cn('label flex-1 border-b py-3 text-left text-[0.6rem] transition-colors sm:text-[0.66rem]', i === index ? 'border-gold text-gold-light' : 'border-line text-stone hover:text-ivory')}
              >
                {p.name.replace('NOIRÉ ', '')}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={product.id} id="showcase-panel" role="tabpanel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_LUXE } }} exit={{ opacity: 0, y: -10, transition: { duration: 0.25 } }} className="mt-8">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-serif text-4xl">{product.name}</h3>
                <p className="font-serif text-2xl text-gold tabular-nums">{formatPrice(size.priceCents)}</p>
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-stone">
                <StarRating value={product.rating} /> <span>{product.concentration}</span>
              </div>
              <p className="mt-5 text-sm text-stone">{product.description}</p>
              <NotesPyramid notes={product.notes} className="mt-7" />
              <div className="mt-7 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
                <SizeSelector sizes={product.sizes} value={size.ml} onChange={setMl} name="showcase-size" />
                <div>
                  <p className="label mb-3 text-stone">Quantity</p>
                  <QuantityStepper value={qty} onChange={setQty} />
                </div>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-6">
                <Button size="lg" className="flex-1" onClick={() => addToCart(product.id, size.ml, qty, { openDrawer: true })} data-testid="showcase-add">
                  Add to bag — {formatPrice(size.priceCents * qty)}
                </Button>
                <Link to={`/product/${product.slug}`} className="label inline-flex items-center gap-2 text-gold hover:text-gold-light">
                  Full story <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
