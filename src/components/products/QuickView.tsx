import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router'
import { ArrowRight, X } from 'lucide-react'
import { getProductById } from '@/data/products'
import { useUI } from '@/store/ui'
import { useOverlay } from '@/hooks/useOverlay'
import { useAddToCart } from '@/hooks/useAddToCart'
import { backdrop, modalPop } from '@/animations/motion'
import { ProductImage } from '@/components/common/ProductImage'
import { SizeSelector } from '@/components/common/SizeSelector'
import { QuantityStepper } from '@/components/common/QuantityStepper'
import { StarRating } from '@/components/common/StarRating'
import { Button } from '@/components/common/Button'
import { NotesPyramid } from './NotesPyramid'
import { WishlistButton } from './WishlistButton'
import { formatPrice } from '@/utils/money'

export function QuickView() {
  const id = useUI((s) => s.quickViewId)
  const setQuickView = useUI((s) => s.setQuickView)
  const product = id ? getProductById(id) : undefined
  const close = () => setQuickView(null)
  const ref = useOverlay<HTMLDivElement>(!!product, close)
  const [ml, setMl] = useState(0)
  const [qty, setQty] = useState(1)
  const addToCart = useAddToCart()

  useEffect(() => {
    if (product) {
      setMl(product.sizes[product.sizes.length - 1].ml)
      setQty(1)
    }
  }, [product])

  const size = product?.sizes.find((s) => s.ml === ml) ?? product?.sizes[0]

  return (
    <AnimatePresence>
      {product && size && (
        <motion.div className="fixed inset-0 z-[60] grid place-items-center p-0 sm:p-6" initial="hidden" animate="show" exit="exit">
          <motion.div variants={backdrop} className="absolute inset-0 bg-noir/85 backdrop-blur-sm" onClick={close} aria-hidden="true" />
          <motion.div ref={ref} variants={modalPop} role="dialog" aria-modal="true" aria-labelledby="qv-title" className="relative grid max-h-[100dvh] w-full max-w-5xl overflow-y-auto border-line bg-noir-2 sm:max-h-[90vh] sm:border md:grid-cols-2">
            <button type="button" onClick={close} className="absolute top-3 right-3 z-10 grid h-11 w-11 place-items-center bg-noir/60 text-ivory hover:text-gold-light" aria-label="Close quick view">
              <X size={20} />
            </button>
            <div className="aspect-[4/5] bg-noir md:aspect-auto">
              <ProductImage product={product} sizes="(min-width: 768px) 50vw, 100vw" priority />
            </div>
            <div className="flex flex-col p-6 sm:p-10">
              <p className="eyebrow">{product.concentration}</p>
              <h2 id="qv-title" className="mt-3 font-serif text-4xl">{product.name}</h2>
              <div className="mt-3 flex items-center gap-3 text-xs text-stone">
                <StarRating value={product.rating} /> <span>{product.rating.toFixed(1)} · demo rating</span>
              </div>
              <p className="mt-5 text-sm text-stone">{product.description}</p>
              <NotesPyramid notes={product.notes} className="mt-6" />
              <div className="mt-6">
                <SizeSelector sizes={product.sizes} value={size.ml} onChange={setMl} name="qv-size" />
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <Button className="flex-1" onClick={() => { addToCart(product.id, size.ml, qty, { openDrawer: true }); close() }}>
                  Add to bag — {formatPrice(size.priceCents * qty)}
                </Button>
              </div>
              <div className="mt-6 flex items-center justify-between">
                <WishlistButton product={product} withLabel />
                <Link to={`/product/${product.slug}`} onClick={close} className="label inline-flex items-center gap-2 text-gold hover:text-gold-light">
                  Full details <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
