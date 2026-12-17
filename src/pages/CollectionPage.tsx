import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { PRODUCTS } from '@/data/products'
import { FAMILIES } from '@/data/families'
import { filterByFamilies, searchProducts, sortProducts, SORT_OPTIONS } from '@/utils/catalog'
import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { ProductCard } from '@/components/products/ProductCard'
import { ProductFilters, type FilterState } from '@/components/products/ProductFilters'
import type { FragranceFamily, SortKey } from '@/types'

const FAMILY_IDS = new Set(FAMILIES.map((f) => f.id))
const SORT_KEYS = new Set(SORT_OPTIONS.map((o) => o.value))

export default function CollectionPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const familyParam = params.get('family') ?? ''
  const families = useMemo(() => familyParam.split(',').filter((f): f is FragranceFamily => FAMILY_IDS.has(f as FragranceFamily)), [familyParam])
  const sortParam = params.get('sort') as SortKey | null
  const sort: SortKey = sortParam && SORT_KEYS.has(sortParam) ? sortParam : 'featured'

  const list = useMemo(() => sortProducts(filterByFamilies(searchProducts(PRODUCTS, q), families), q && sort === 'featured' ? 'featured' : sort), [q, families, sort])

  const update = (next: Partial<{ q: string; families: FragranceFamily[]; sort: SortKey }>) => {
    const p = new URLSearchParams(params)
    const set = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k))
    if (next.q !== undefined) set('q', next.q)
    if (next.families !== undefined) set('family', next.families.join(','))
    if (next.sort !== undefined) set('sort', next.sort === 'featured' ? '' : next.sort)
    setParams(p, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <Seo title="The Collection" description="Shop every NOIRÉ fragrance. Filter extraits and eaux de parfum by woody, floral, oriental, fresh, citrus and spicy families." />
      <PageHeader eyebrow="Shop" title="The Collection" intro="Eight compositions, each a portrait in scent. Filter by family, search by note, or let your instinct lead." crumbs={[{ label: 'Home', to: '/' }, { label: 'Collections' }]}>
        <form role="search" className="mt-10 flex max-w-xl items-center gap-3 border-b border-line focus-within:border-gold" onSubmit={(e) => e.preventDefault()} data-reveal>
          <Search size={18} className="text-gold" aria-hidden="true" />
          <label htmlFor="collection-q" className="sr-only">Search the collection</label>
          <input id="collection-q" type="search" value={q} onChange={(e) => update({ q: e.target.value })} placeholder="Search by name or note — e.g. rose, oud, bergamot" className="w-full bg-transparent py-3 placeholder:text-stone/60 focus:outline-none" data-testid="collection-search" />
          {q && (
            <button type="button" onClick={() => update({ q: '' })} className="text-stone hover:text-ivory" aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </form>
      </PageHeader>

      <section className="container-luxe py-12 md:py-16" aria-label="Products">
        <ProductFilters value={{ families, sort }} onChange={(v: FilterState) => update({ families: v.families, sort: v.sort })} count={list.length} idPrefix="col" />
        {q && <p className="mt-6 text-sm text-stone">Showing results for “<span className="text-ivory">{q}</span>”</p>}
        <motion.ul layout className="mt-12 grid grid-cols-1 gap-x-6 gap-y-16 xs:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="collection-grid">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.li key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                <ProductCard product={p} index={i} priority={i < 4} headingLevel="h2" />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {list.length === 0 && (
          <div className="py-24 text-center" data-testid="no-results">
            <p className="font-serif text-3xl">No fragrances found</p>
            <p className="mt-3 text-stone">Try another note or clear your filters.</p>
            <button type="button" onClick={() => setParams(new URLSearchParams(), { replace: true })} className="label mt-6 text-gold hover:text-gold-light">Clear all filters</button>
          </div>
        )}
      </section>
    </>
  )
}
