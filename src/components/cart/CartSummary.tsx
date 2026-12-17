import { formatPrice } from '@/utils/money'
import { getTotals, type ShippingMethod } from '@/store/cart'
import type { CartItem } from '@/types'
import { cn } from '@/utils/cn'

export function FreeShippingMeter({ items, className }: { items: CartItem[]; className?: string }) {
  const { subtotalCents, remainingForFreeCents, qualifiesFree } = getTotals(items)
  const pct = Math.min(100, (subtotalCents / (subtotalCents + remainingForFreeCents || 1)) * 100)
  return (
    <div className={className}>
      <p className="text-xs text-stone" aria-live="polite">
        {qualifiesFree ? <span className="text-gold-light">Your order qualifies for complimentary delivery.</span> : <>Add <span className="text-ivory">{formatPrice(remainingForFreeCents)}</span> for complimentary delivery.</>}
      </p>
      <div className="mt-2 h-px w-full bg-line" aria-hidden="true">
        <div className="h-px bg-gold transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function CartSummary({ items, method = 'standard', className, showShippingNote = true }: { items: CartItem[]; method?: ShippingMethod; className?: string; showShippingNote?: boolean }) {
  const t = getTotals(items, method)
  return (
    <dl className={cn('space-y-3 text-sm', className)} data-testid="cart-summary">
      <div className="flex justify-between">
        <dt className="text-stone">Subtotal ({t.count} {t.count === 1 ? 'item' : 'items'})</dt>
        <dd className="tabular-nums" data-testid="subtotal">{formatPrice(t.subtotalCents)}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-stone">{method === 'express' ? 'Express delivery' : 'Standard delivery'}</dt>
        <dd className="tabular-nums" data-testid="shipping">{t.shippingCents === 0 ? 'Complimentary' : formatPrice(t.shippingCents)}</dd>
      </div>
      {showShippingNote && <p className="text-xs text-stone/80">Taxes are not calculated in this demo store.</p>}
      <div className="flex items-baseline justify-between border-t border-line pt-4">
        <dt className="label text-ivory">Total (USD)</dt>
        <dd className="font-serif text-3xl text-gold-light tabular-nums" data-testid="total">{formatPrice(t.totalCents)}</dd>
      </div>
    </dl>
  )
}
