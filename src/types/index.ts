export type FragranceFamily = 'woody' | 'floral' | 'oriental' | 'fresh' | 'citrus' | 'spicy'

export type BottleShape = 'monolith' | 'orb' | 'facet' | 'column'

export interface BottleDesign {
  shape: BottleShape
  /** Liquid colour (hex). */
  liquid: string
  /** Subtle tint of the glass itself (hex). */
  glassTint: string
  /** Cap finish. */
  cap: 'gold' | 'black-gold' | 'champagne'
}

export interface SizeOption {
  ml: number
  /** Price in USD cents to avoid floating-point drift. */
  priceCents: number
}

export interface FragranceNotes {
  top: string[]
  heart: string[]
  base: string[]
}

export interface Product {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  story: string
  concentration: string
  families: FragranceFamily[]
  notes: FragranceNotes
  sizes: SizeOption[]
  /** Average of demonstration ratings (0–5). */
  rating: number
  /** Lower = sells better. Used for "Best selling" sort. */
  popularity: number
  /** ISO date used for "Newest" sort. */
  releasedAt: string
  signature: boolean
  intensity: 1 | 2 | 3 | 4 | 5
  longevity: string
  sillage: string
  bottle: BottleDesign
}

export interface CartItem {
  /** Stable line id (kept when the size changes) so UI transitions don't flash. */
  uid?: string
  productId: string
  ml: number
  quantity: number
}

export interface Review {
  id: string
  name: string
  location: string
  rating: number
  productId: string
  title: string
  body: string
}

export type SortKey = 'featured' | 'best-selling' | 'price-asc' | 'price-desc' | 'newest' | 'name'
