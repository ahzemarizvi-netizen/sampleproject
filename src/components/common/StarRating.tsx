import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

export function StarRating({ value, className, size = 14 }: { value: number; className?: string; size?: number }) {
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`Rated ${value.toFixed(1)} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
            <Star size={size} strokeWidth={1.2} className="absolute inset-0 text-gold/40" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star size={size} strokeWidth={1.2} className="fill-gold text-gold" />
            </span>
          </span>
        )
      })}
    </span>
  )
}
