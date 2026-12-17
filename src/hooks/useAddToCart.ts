import { useCallback } from 'react'
import { useCart } from '@/store/cart'
import { useUI } from '@/store/ui'
import { getProductById } from '@/data/products'

export function useAddToCart() {
  const add = useCart((s) => s.add)
  const toast = useUI((s) => s.toast)
  const setCartOpen = useUI((s) => s.setCartOpen)
  return useCallback(
    (productId: string, ml: number, quantity = 1, { openDrawer = false } = {}) => {
      add(productId, ml, quantity)
      const p = getProductById(productId)
      if (openDrawer) setCartOpen(true)
      else toast(`${p?.name ?? 'Fragrance'} · ${ml} ml added to your bag`)
    },
    [add, toast, setCartOpen],
  )
}
