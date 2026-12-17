import { Minus, Plus } from 'lucide-react'
import { MAX_QTY } from '@/store/cart'
import { cn } from '@/utils/cn'

export function QuantityStepper({ value, onChange, label = 'Quantity', size = 'md', className }: { value: number; onChange: (v: number) => void; label?: string; size?: 'sm' | 'md'; className?: string }) {
  const h = size === 'sm' ? 'h-9' : 'h-12'
  const btn = cn('grid aspect-square place-items-center text-stone transition-colors hover:text-gold-light disabled:opacity-30', h)
  return (
    <div className={cn('inline-flex items-center border border-line', className)} role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={`Decrease ${label.toLowerCase()}`}>
        <Minus size={14} aria-hidden="true" />
      </button>
      <output className={cn('grid min-w-10 place-items-center text-sm tabular-nums', h)} aria-live="polite" aria-label={`${label}: ${value}`}>
        {value}
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= MAX_QTY} aria-label={`Increase ${label.toLowerCase()}`}>
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  )
}
