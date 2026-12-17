import { createElement, type ReactNode } from 'react'
import { cn } from '@/utils/cn'

/**
 * Renders a heading split into masked words so GSAP (useReveal) can animate them.
 * Screen readers get the full text via aria-label; the split spans are aria-hidden.
 */
export function SplitHeading({ as = 'h2', text, className, children }: { as?: 'h1' | 'h2' | 'h3'; text: string; className?: string; children?: ReactNode }) {
  const words = text.split(' ')
  return createElement(
    as,
    { className: cn(className), 'data-split': '', 'aria-label': text },
    <>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="split-word inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span className="inline-block">{w}{i < words.length - 1 ? '\u00A0' : ''}</span>
        </span>
      ))}
      {children}
    </>,
  )
}
