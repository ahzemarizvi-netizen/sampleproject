import { useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Eye, Plus } from 'lucide-react'
import type { Product } from '@/types'
import { ProductImage } from '@/components/common/ProductImage'
import { SizeSelector } from '@/components/common/SizeSelector'
import { WishlistButton } from './WishlistButton'
import { FAMILY_LABEL } from '@/data/families'
import { formatPrice } from '@/utils/money'
import { useAddToCart } from '@/hooks/useAddToCart'
import { useUI } from '@/store/ui'
import { EASE_LUXE } from '@/animations/motion'
import { cn } from '@/utils/cn'

export function ProductCard({ product, index = 0, showSizes = true, priority = false, headingLevel = 'h3' }: { product: Product; index?: number; showSizes?: boolean; priority?: boolean; headingLevel?: 'h2' | 'h3' }) {
  const [ml, setMl] = useState(product.sizes[product.sizes.length - 1].ml)
  const size = product.sizes.find((s) => s.ml === ml)!
  const addToCart = useAddToCart()
  const setQuickView = useUI((s) => s.setQuickView)
  const Heading = headingLevel

  return (
    <motion.article
      className="group relative flex flex-col"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.9, delay: (index % 4) * 0.08, ease: EASE_LUXE }}
      data-testid="product-card"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-noir-2">
        <Link to={`/product/${product.slug}`} className="block h-full w-full" aria-label={`View ${product.name}`} tabIndex={-1}>
          <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04]">
            <ProductImage product={product} priority={priority} />
          </div>
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
            <ProductImage product={product} variant="angle" alt="" />
          </div>
        </Link>
        <div className="absolute top-4 left-4 flex gap-2">
          {product.signature && <span className="label bg-noir/70 px-2.5 py-1 text-[0.6rem] text-gold backdrop-blur">Signature</span>}
        </div>
        <WishlistButton product={product} className="absolute top-3 right-3 grid h-10 w-10 place-items-center bg-noir/50 backdrop-blur" />
        <div className="absolute inset-x-3 bottom-3 flex translate-y-0 gap-2 opacity-100 transition-all duration-500 lg:translate-y-3 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
          <button type="button" onClick={() => setQuickView(product.id)} className="label flex h-11 flex-1 items-center justify-center gap-2 border border-ivory/20 bg-noir/80 text-ivory backdrop-blur transition-colors hover:border-gold hover:text-gold-light" aria-label={`Quick view ${product.name}`}>
            <Eye size={14} aria-hidden="true" /> Quick view
          </button>
          <button
            type="button"
            onClick={() => addToCart(product.id, ml)}
            className="label flex h-11 flex-1 items-center justify-center gap-2 bg-gold text-noir transition-colors hover:bg-gold-light"
            aria-label={`Add ${product.name} ${ml} ml to bag`}
            data-testid="card-add"
          >
            <Plus size={14} aria-hidden="true" /> Add
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="label mb-2 text-[0.6rem] text-stone">{product.families.map((f) => FAMILY_LABEL[f]).join(' · ')}</p>
            <Heading className="font-serif text-2xl leading-tight">
              <Link to={`/product/${product.slug}`} className="transition-colors hover:text-gold-light">{product.name}</Link>
            </Heading>
          </div>
          <p className="shrink-0 pt-6 font-serif text-xl text-gold tabular-nums" aria-label={`Price ${formatPrice(size.priceCents)}`}>{formatPrice(size.priceCents)}</p>
        </div>
        <p className="mt-2 text-sm text-stone">{product.tagline}</p>
        {showSizes && (
          <div className="mt-4 flex items-center justify-between gap-3">
            <SizeSelector sizes={product.sizes} value={ml} onChange={setMl} compact />
            <Link to={`/product/${product.slug}`} className={cn('label text-ivory/80 underline decoration-gold/50 underline-offset-[6px] transition-colors hover:text-gold-light')}>
              Details
            </Link>
          </div>
        )}
      </div>
    </motion.article>
  )
}
