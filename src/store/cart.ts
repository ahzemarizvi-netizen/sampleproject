import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem } from '@/types'
import { getProductById } from '@/data/products'
import { SHIPPING } from '@/data/site'

export const MAX_QTY = 10

interface CartState {
  items: CartItem[]
  add: (productId: string, ml: number, quantity?: number) => void
  remove: (productId: string, ml: number) => void
  setQuantity: (productId: string, ml: number, quantity: number) => void
  changeSize: (productId: string, fromMl: number, toMl: number) => void
  clear: () => void
}

const clampQty = (q: number) => Math.max(1, Math.min(MAX_QTY, Math.round(q)))
const same = (a: CartItem, id: string, ml: number) => a.productId === id && a.ml === ml

/** Drops anything that no longer matches the catalogue (e.g. a stale persisted size). */
const sanitise = (items: CartItem[]) =>
  items.filter((i) => getProductById(i.productId)?.sizes.some((s) => s.ml === i.ml) && i.quantity > 0).map((i) => ({ ...i, quantity: clampQty(i.quantity) }))

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (productId, ml, quantity = 1) =>
        set((s) => {
          const existing = s.items.find((i) => same(i, productId, ml))
          if (existing) return { items: s.items.map((i) => (i === existing ? { ...i, quantity: clampQty(i.quantity + quantity) } : i)) }
          return { items: [...s.items, { uid: `${productId}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, productId, ml, quantity: clampQty(quantity) }] }
        }),
      remove: (productId, ml) => set((s) => ({ items: s.items.filter((i) => !same(i, productId, ml)) })),
      setQuantity: (productId, ml, quantity) =>
        set((s) => ({ items: s.items.map((i) => (same(i, productId, ml) ? { ...i, quantity: clampQty(quantity) } : i)) })),
      changeSize: (productId, fromMl, toMl) =>
        set((s) => {
          if (fromMl === toMl) return s
          const from = s.items.find((i) => same(i, productId, fromMl))
          if (!from) return s
          const target = s.items.find((i) => same(i, productId, toMl))
          if (target) {
            // Merge into the existing line for that size.
            return {
              items: s.items
                .filter((i) => i !== from)
                .map((i) => (i === target ? { ...i, quantity: clampQty(i.quantity + from.quantity) } : i)),
            }
          }
          return { items: s.items.map((i) => (i === from ? { ...i, ml: toMl } : i)) }
        }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'noire-cart',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      merge: (persisted, current) => ({ ...current, items: sanitise((persisted as { items?: CartItem[] })?.items ?? []) }),
    },
  ),
)

export interface CartLine extends CartItem {
  key: string
  unitCents: number
  lineCents: number
}

export function getLines(items: CartItem[]): CartLine[] {
  return items.flatMap((i) => {
    const p = getProductById(i.productId)
    const size = p?.sizes.find((s) => s.ml === i.ml)
    if (!p || !size) return []
    return [{ ...i, key: i.uid ?? `${i.productId}-${i.ml}`, unitCents: size.priceCents, lineCents: size.priceCents * i.quantity }]
  })
}

export type ShippingMethod = 'standard' | 'express'

export function getTotals(items: CartItem[], method: ShippingMethod = 'standard') {
  const lines = getLines(items)
  const subtotalCents = lines.reduce((s, l) => s + l.lineCents, 0)
  const count = lines.reduce((s, l) => s + l.quantity, 0)
  const qualifiesFree = subtotalCents >= SHIPPING.freeThresholdCents
  const shippingCents = subtotalCents === 0 ? 0 : method === 'express' ? SHIPPING.expressCents : qualifiesFree ? 0 : SHIPPING.standardCents
  return { lines, count, subtotalCents, shippingCents, totalCents: subtotalCents + shippingCents, qualifiesFree, remainingForFreeCents: Math.max(0, SHIPPING.freeThresholdCents - subtotalCents) }
}

export const useCartCount = () => useCart((s) => s.items.reduce((n, i) => n + i.quantity, 0))
