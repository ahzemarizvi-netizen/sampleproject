import { useId } from 'react'
import type { SizeOption } from '@/types'
import { formatPrice } from '@/utils/money'
import { cn } from '@/utils/cn'

export function SizeSelector({ sizes, value, onChange, compact = false, name }: { sizes: SizeOption[]; value: number; onChange: (ml: number) => void; compact?: boolean; name?: string }) {
  const id = useId()
  return (
    <fieldset>
      <legend className={cn('label mb-3 text-stone', compact && 'sr-only')}>Size</legend>
      <div className="flex flex-wrap gap-2">
        {sizes.map((s) => {
          const checked = s.ml === value
          return (
            <label
              key={s.ml}
              className={cn(
                'relative flex cursor-pointer items-center justify-center border text-center transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold-light',
                compact ? 'h-9 min-w-16 px-3 text-xs' : 'h-14 min-w-28 flex-col px-5',
                checked ? 'border-gold bg-gold/10 text-ivory' : 'border-line text-stone hover:border-stone',
              )}
            >
              <input type="radio" className="sr-only" name={name ?? id} value={s.ml} checked={checked} onChange={() => onChange(s.ml)} />
              <span className={cn('tabular-nums', !compact && 'text-sm')}>{s.ml} ml</span>
              {!compact && <span className="text-[0.7rem] text-stone">{formatPrice(s.priceCents)}</span>}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
