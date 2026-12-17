import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { FAMILIES } from '@/data/families'
import { PRODUCTS, fromPrice } from '@/data/products'
import { matchFamilies } from '@/utils/catalog'
import { formatPrice } from '@/utils/money'
import { SectionHeading } from '@/components/common/SectionHeading'
import { ProductImage } from '@/components/common/ProductImage'
import { useReveal } from '@/animations/useReveal'
import { EASE_LUXE } from '@/animations/motion'
import { useAddToCart } from '@/hooks/useAddToCart'
import type { FragranceFamily } from '@/types'
import { cn } from '@/utils/cn'

export function FragranceFinder({ headingLevel = 'h2' }: { headingLevel?: 'h1' | 'h2' }) {
  const ref = useReveal<HTMLElement>()
  const [selected, setSelected] = useState<FragranceFamily[]>([])
  const results = useMemo(() => matchFamilies(PRODUCTS, selected), [selected])
  const addToCart = useAddToCart()

  const toggle = (id: FragranceFamily) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <section ref={ref} id="discover" className="relative overflow-hidden py-24 md:py-36" aria-labelledby="finder-title">
      <div aria-hidden="true" className="pointer-events-none absolute top-1/3 -right-40 h-[520px] w-[520px] rounded-full bg-gold/[0.06] blur-[120px]" />
      <div className="container-luxe relative">
        {headingLevel === 'h2' ? (
          <SectionHeading id="finder-title" eyebrow="Fragrance finder" title="Find your signature." intro="Choose the families that move you. We will reveal the NOIRÉ extraits that speak your language." />
        ) : (
          <h2 id="finder-title" className="heading-md" data-reveal>Choose the families that move you</h2>
        )}

        <div className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label="Fragrance families" data-reveal>
          {FAMILIES.map((f, i) => {
            const on = selected.includes(f.id)
            return (
              <motion.button
                key={f.id}
                type="button"
                onClick={() => toggle(f.id)}
                aria-pressed={on}
                whileTap={{ scale: 0.985 }}
                className={cn('group relative flex min-h-40 flex-col items-start bg-noir p-6 text-left transition-colors duration-500 md:p-8', on ? 'bg-noir-3' : 'hover:bg-noir-2')}
                data-testid={`family-${f.id}`}
              >
                <span className="flex w-full items-center justify-between">
                  <span className="label text-stone">0{i + 1}</span>
                  <span className={cn('grid h-6 w-6 place-items-center border transition-colors', on ? 'border-gold bg-gold text-noir' : 'border-line text-transparent group-hover:border-stone')} aria-hidden="true">
                    <Check size={13} strokeWidth={2.5} />
                  </span>
                </span>
                <span className={cn('mt-6 font-serif text-3xl transition-colors', on ? 'text-gold-light' : 'text-ivory')}>{f.label}</span>
                <span className="mt-2 text-sm text-stone">{f.description}</span>
                <span className={cn('absolute inset-x-0 bottom-0 h-px origin-left bg-gold transition-transform duration-700', on ? 'scale-x-100' : 'scale-x-0')} aria-hidden="true" />
              </motion.button>
            )
          })}
        </div>

        <div className="mt-12" aria-live="polite" data-testid="finder-results">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <p className="label text-stone">
              {selected.length === 0 ? 'Select one or more families to begin' : `${results.length} ${results.length === 1 ? 'fragrance matches' : 'fragrances match'} your selection`}
            </p>
            {selected.length > 0 && (
              <button type="button" onClick={() => setSelected([])} className="label inline-flex items-center gap-2 text-gold hover:text-gold-light">
                <RotateCcw size={13} aria-hidden="true" /> Reset
              </button>
            )}
          </div>
          <ul className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {results.slice(0, 4).map(({ product: p, matches }, i) => (
                <motion.li
                  key={p.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.6, ease: EASE_LUXE } }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                  className="flex gap-4 bg-noir p-4"
                >
                  <Link to={`/product/${p.slug}`} className="h-32 w-24 shrink-0 overflow-hidden bg-noir-2" tabIndex={-1} aria-hidden="true">
                    <ProductImage product={p} sizes="96px" alt="" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="label text-[0.58rem] text-gold">{matches === selected.length ? 'Perfect match' : `${matches} of ${selected.length} families`}</p>
                    <Link to={`/product/${p.slug}`} className="mt-1 font-serif text-xl leading-tight hover:text-gold-light">{p.name}</Link>
                    <p className="mt-1 line-clamp-2 text-xs text-stone">{p.tagline}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <span className="text-sm text-ivory tabular-nums">from {formatPrice(fromPrice(p))}</span>
                      <button type="button" onClick={() => addToCart(p.id, p.sizes[0].ml)} className="label inline-flex items-center gap-1 text-gold hover:text-gold-light" aria-label={`Add ${p.name} ${p.sizes[0].ml} ml to bag`}>
                        Add <ArrowRight size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          {results.length > 4 && (
            <Link to={`/collections?family=${selected.join(',')}`} className="label mt-6 inline-flex items-center gap-2 text-gold hover:text-gold-light">
              See all {results.length} matches <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
