import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { getProductById } from '@/data/products'
import { useCart, type CartLine } from '@/store/cart'
import { ProductImage } from '@/components/common/ProductImage'
import { QuantityStepper } from '@/components/common/QuantityStepper'
import { formatPrice } from '@/utils/money'
import { cn } from '@/utils/cn'

export function CartLineItem({ line, onNavigate, size = 'md' }: { line: CartLine; onNavigate?: () => void; size?: 'md' | 'lg' }) {
  const product = getProductById(line.productId)!
  const { setQuantity, remove, changeSize } = useCart()
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.25 } }}
      className="flex gap-4 border-b border-line py-5 sm:gap-5"
      data-testid="cart-line"
    >
      <Link to={`/product/${product.slug}`} onClick={onNavigate} className={cn('shrink-0 overflow-hidden bg-noir', size === 'lg' ? 'h-36 w-28 sm:h-44 sm:w-36' : 'h-28 w-22')} tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} sizes="144px" alt="" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link to={`/product/${product.slug}`} onClick={onNavigate} className={cn('block font-serif leading-tight hover:text-gold-light', size === 'lg' ? 'text-2xl' : 'text-xl')}>
              {product.name}
            </Link>
            <p className="mt-1 text-xs text-stone">{product.concentration}</p>
          </div>
          <p className="shrink-0 font-serif text-lg text-gold tabular-nums" data-testid="line-total">{formatPrice(line.lineCents)}</p>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex items-center gap-2 text-xs text-stone">
            <span className="label">Size</span>
            <select
              value={line.ml}
              onChange={(e) => changeSize(line.productId, line.ml, Number(e.target.value))}
              className="border border-line bg-noir-2 px-2 py-1.5 text-xs focus:border-gold focus:outline-none"
              aria-label={`Size for ${product.name}`}
            >
              {product.sizes.map((s) => (
                <option key={s.ml} value={s.ml}>{s.ml} ml — {formatPrice(s.priceCents)}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <QuantityStepper size="sm" value={line.quantity} onChange={(q) => setQuantity(line.productId, line.ml, q)} label={`Quantity of ${product.name}`} />
          <button type="button" onClick={() => remove(line.productId, line.ml)} className="label inline-flex items-center gap-1.5 text-stone transition-colors hover:text-danger" aria-label={`Remove ${product.name} ${line.ml} ml from bag`}>
            <Trash2 size={13} aria-hidden="true" /> Remove
          </button>
        </div>
      </div>
    </motion.li>
  )
}
