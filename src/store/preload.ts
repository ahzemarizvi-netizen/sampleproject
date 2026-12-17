import { create } from 'zustand'

/** Real loading milestones that drive the preloader progress (no fake timers). */
export type Milestone = 'fonts' | 'app' | 'scene'

interface PreloadState {
  done: Record<Milestone, boolean>
  /** Whether the current page needs the hero 3D scene before revealing. */
  needsScene: boolean
  /** True once the preloader has faded out and page entrance animations may run. */
  revealed: boolean
  setRevealed: () => void
  complete: (m: Milestone) => void
  setNeedsScene: (v: boolean) => void
}

export const usePreload = create<PreloadState>()((set) => ({
  done: { fonts: false, app: false, scene: false },
  needsScene: false,
  revealed: false,
  setRevealed: () => set({ revealed: true }),
  complete: (m) => set((s) => (s.done[m] ? s : { done: { ...s.done, [m]: true } })),
  setNeedsScene: (needsScene) => set({ needsScene }),
}))
