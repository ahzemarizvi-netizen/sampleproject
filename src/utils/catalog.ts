import type { FragranceFamily, Product, SortKey } from '@/types'
import { fromPrice } from '@/data/products'
import { FAMILY_LABEL } from '@/data/families'

const normalise = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Matches a query against name, tagline, families and notes (accent-insensitive). */
export function searchProducts(products: Product[], query: string): Product[] {
  const terms = normalise(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return products
  return products
    .map((p) => {
      const name = normalise(p.name)
      const hay = normalise(
        [p.name, p.tagline, p.description, ...p.families.map((f) => FAMILY_LABEL[f]), ...p.notes.top, ...p.notes.heart, ...p.notes.base].join(' '),
      )
      if (!terms.every((t) => hay.includes(t))) return null
      const score = terms.reduce((s, t) => s + (name.includes(t) ? 3 : 1), 0)
      return { p, score }
    })
    .filter((x): x is { p: Product; score: number } => x !== null)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p)
}

export function filterByFamilies(products: Product[], families: FragranceFamily[], mode: 'any' | 'all' = 'any') {
  if (!families.length) return products
  return products.filter((p) => (mode === 'all' ? families.every((f) => p.families.includes(f)) : families.some((f) => p.families.includes(f))))
}

export function filterByPrice(products: Product[], maxCents: number | null) {
  if (maxCents == null) return products
  return products.filter((p) => fromPrice(p) <= maxCents)
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'best-selling', label: 'Best selling' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name A–Z' },
]

export function sortProducts(products: Product[], key: SortKey): Product[] {
  const list = [...products]
  switch (key) {
    case 'best-selling':
      return list.sort((a, b) => a.popularity - b.popularity)
    case 'price-asc':
      return list.sort((a, b) => fromPrice(a) - fromPrice(b))
    case 'price-desc':
      return list.sort((a, b) => fromPrice(b) - fromPrice(a))
    case 'newest':
      return list.sort((a, b) => b.releasedAt.localeCompare(a.releasedAt))
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name))
    default:
      return list.sort((a, b) => Number(b.signature) - Number(a.signature) || a.popularity - b.popularity)
  }
}

/** Ranks products by how many of the selected families they match (fragrance finder). */
export function matchFamilies(products: Product[], families: FragranceFamily[]) {
  if (!families.length) return []
  return products
    .map((p) => ({ product: p, matches: p.families.filter((f) => families.includes(f)).length }))
    .filter((r) => r.matches > 0)
    .sort((a, b) => b.matches - a.matches || a.product.popularity - b.product.popularity)
}
