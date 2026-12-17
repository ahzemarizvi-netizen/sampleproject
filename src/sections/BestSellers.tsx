import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PRODUCTS } from '@/data/products'
import { filterByFamilies, sortProducts } from '@/utils/catalog'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductFilters, type FilterState } from '@/components/products/ProductFilters'
import { SectionHeading } from '@/components/common/SectionHeading'
import { ButtonLink } from '@/components/common/Button'
import { useReveal } from '@/animations/useReveal'

export function BestSellers() {
  const ref = useReveal<HTMLElement>()
  const [filters, setFilters] = useState<FilterState>({ families: [], sort: 'best-selling' })
  const list = useMemo(() => sortProducts(filterByFamilies(PRODUCTS, filters.families), filters.sort), [filters])

  return (
    <section ref={ref} className="border-t border-line bg-noir-2/40 py-24 md:py-36" aria-labelledby="bestsellers-title" id="bestsellers">
      <div className="container-luxe">
        <div className="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading id="bestsellers-title" eyebrow="Most loved" title="Best Sellers" intro="The fragrances our clients return to, season after season." />
        </div>
        <ProductFilters value={filters} onChange={setFilters} count={list.length} idPrefix="bs" />
        <motion.ul layout className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-4" aria-label="Best selling fragrances">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.4 }}>
                <ProductCard product={p} index={i} showSizes={false} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {list.length === 0 && <p className="py-16 text-center text-stone">No fragrances match these families yet.</p>}
        <div className="mt-16 flex justify-center" data-reveal>
          <ButtonLink to="/collections" variant="outline" size="lg">Shop the full collection</ButtonLink>
        </div>
      </div>
    </section>
  )
}
