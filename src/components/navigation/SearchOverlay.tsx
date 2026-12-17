import { AnimatePresence, motion } from 'framer-motion'
import { useDeferredValue, useEffect, useId, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRight, Search, X } from 'lucide-react'
import { PRODUCTS, fromPrice } from '@/data/products'
import { FAMILIES } from '@/data/families'
import { searchProducts } from '@/utils/catalog'
import { formatPrice } from '@/utils/money'
import { useUI } from '@/store/ui'
import { useOverlay } from '@/hooks/useOverlay'
import { backdrop, modalPop } from '@/animations/motion'
import { ProductImage } from '@/components/common/ProductImage'

export function SearchOverlay() {
  const open = useUI((s) => s.searchOpen)
  const setOpen = useUI((s) => s.setSearchOpen)
  const close = () => setOpen(false)
  const ref = useOverlay<HTMLDivElement>(open, close)
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query)
  const navigate = useNavigate()
  const id = useId()
  const results = deferred.trim() ? searchProducts(PRODUCTS, deferred).slice(0, 6) : []

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  // Global shortcut: "/" or Ctrl/⌘+K opens search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(tag))) {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setOpen])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return
    close()
    navigate(`/collections?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[60]" initial="hidden" animate="show" exit="exit">
          <motion.div variants={backdrop} className="absolute inset-0 bg-noir/80 backdrop-blur-md" onClick={close} aria-hidden="true" />
          <motion.div ref={ref} variants={modalPop} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} className="relative mx-auto mt-0 flex max-h-[100dvh] w-full max-w-4xl flex-col border-line bg-noir-2 sm:mt-[8vh] sm:max-h-[84vh] sm:border">
            <h2 id={`${id}-title`} className="sr-only">Search fragrances</h2>
            <form onSubmit={submit} role="search" className="flex items-center gap-4 border-b border-line px-6 py-5 sm:px-8">
              <Search size={20} className="shrink-0 text-gold" aria-hidden="true" />
              <label htmlFor={`${id}-q`} className="sr-only">Search by name, note or family</label>
              <input
                id={`${id}-q`}
                data-autofocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search oud, rose, citrus…"
                autoComplete="off"
                className="w-full bg-transparent font-serif text-2xl placeholder:text-stone/60 focus:outline-none sm:text-3xl"
                aria-controls={`${id}-results`}
              />
              <button type="button" onClick={close} className="grid h-10 w-10 shrink-0 place-items-center text-stone hover:text-ivory" aria-label="Close search">
                <X size={20} />
              </button>
            </form>
            <div className="overflow-y-auto px-6 py-6 sm:px-8" id={`${id}-results`} aria-live="polite">
              {!deferred.trim() && (
                <div>
                  <p className="label mb-4 text-stone">Explore by family</p>
                  <div className="flex flex-wrap gap-2">
                    {FAMILIES.map((f) => (
                      <Link key={f.id} to={`/collections?family=${f.id}`} onClick={close} className="label border border-line px-4 py-2.5 text-ivory transition-colors hover:border-gold hover:text-gold-light">
                        {f.label}
                      </Link>
                    ))}
                  </div>
                  <p className="mt-6 text-xs text-stone">Tip: press <kbd className="border border-line px-1.5 py-0.5">/</kbd> anywhere to search.</p>
                </div>
              )}
              {deferred.trim() && results.length === 0 && <p className="text-stone">No fragrances match “{deferred}”. Try a note such as “amber” or “jasmine”.</p>}
              {results.length > 0 && (
                <>
                  <p className="label mb-4 text-stone">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
                  <ul className="grid gap-px bg-line sm:grid-cols-2">
                    {results.map((p) => (
                      <li key={p.id} className="bg-noir-2">
                        <Link to={`/product/${p.slug}`} onClick={close} className="group flex items-center gap-4 p-3 transition-colors hover:bg-noir-3">
                          <span className="h-20 w-16 shrink-0 overflow-hidden bg-noir">
                            <ProductImage product={p} sizes="64px" alt="" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-serif text-xl group-hover:text-gold-light">{p.name}</span>
                            <span className="block truncate text-xs text-stone">{p.tagline}</span>
                            <span className="mt-1 block text-xs text-gold">from {formatPrice(fromPrice(p))}</span>
                          </span>
                          <ArrowRight size={16} className="text-stone transition-transform group-hover:translate-x-1 group-hover:text-gold" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <button type="submit" onClick={submit} className="label mt-6 inline-flex items-center gap-2 text-gold hover:text-gold-light">
                    View all results <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
