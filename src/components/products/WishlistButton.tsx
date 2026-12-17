import { Heart } from 'lucide-react'
import { motion } from 'framer-motion'
import { useWishlist } from '@/store/wishlist'
import { useUI } from '@/store/ui'
import { cn } from '@/utils/cn'
import type { Product } from '@/types'

export function WishlistButton({ product, className, withLabel = false }: { product: Product; className?: string; withLabel?: boolean }) {
  const active = useWishlist((s) => s.ids.includes(product.id))
  const toggle = useWishlist((s) => s.toggle)
  const toast = useUI((s) => s.toast)
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.85 }}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle(product.id)
        toast(active ? `${product.name} removed from your wishlist` : `${product.name} saved to your wishlist`)
      }}
      aria-pressed={active}
      aria-label={active ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      className={cn('inline-flex items-center gap-2 transition-colors', active ? 'text-gold' : 'text-ivory/80 hover:text-gold-light', className)}
    >
      <Heart size={18} strokeWidth={1.4} className={cn('transition-all duration-300', active && 'fill-gold')} aria-hidden="true" />
      {withLabel && <span className="label">{active ? 'Saved' : 'Save to wishlist'}</span>}
    </motion.button>
  )
}
