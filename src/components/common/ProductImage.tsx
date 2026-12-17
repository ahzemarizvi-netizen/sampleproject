import { useState } from 'react'
import type { Product } from '@/types'
import { productImage } from '@/data/products'
import { cn } from '@/utils/cn'

/**
 * Original pre-rendered product photography (generated from the procedural 3D bottle).
 * Fixed aspect-ratio box prevents layout shift; srcset serves 600w/1200w.
 */
export function ProductImage({ product, variant = 'front', sizes = '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw', className, priority = false, alt }: { product: Product; variant?: 'front' | 'angle'; sizes?: string; className?: string; priority?: boolean; alt?: string }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <img
      src={productImage(product, variant, 600)}
      srcSet={`${productImage(product, variant, 600)} 600w, ${productImage(product, variant, 1200)} 1200w`}
      sizes={sizes}
      width={600}
      height={750}
      alt={alt ?? `${product.name} ${product.concentration} bottle with gold cap`}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={cn('h-full w-full object-cover transition-opacity duration-700', loaded ? 'opacity-100' : 'opacity-0', className)}
    />
  )
}
