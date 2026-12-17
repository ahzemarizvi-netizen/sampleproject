import { create } from 'zustand'

interface Toast { id: number; message: string }

interface UIState {
  cartOpen: boolean
  searchOpen: boolean
  menuOpen: boolean
  quickViewId: string | null
  toasts: Toast[]
  setCartOpen: (v: boolean) => void
  setSearchOpen: (v: boolean) => void
  setMenuOpen: (v: boolean) => void
  setQuickView: (id: string | null) => void
  toast: (message: string) => void
  dismissToast: (id: number) => void
}

let toastId = 0

export const useUI = create<UIState>()((set) => ({
  cartOpen: false,
  searchOpen: false,
  menuOpen: false,
  quickViewId: null,
  toasts: [],
  setCartOpen: (cartOpen) => set({ cartOpen, menuOpen: false, searchOpen: false }),
  setSearchOpen: (searchOpen) => set({ searchOpen, menuOpen: false }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setQuickView: (quickViewId) => set({ quickViewId }),
  toast: (message) => {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message }] }))
    window.setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3200)
  },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
