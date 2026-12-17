import { SlidersHorizontal, X } from 'lucide-react'
import { FAMILIES } from '@/data/families'
import { SORT_OPTIONS } from '@/utils/catalog'
import type { FragranceFamily, SortKey } from '@/types'
import { cn } from '@/utils/cn'

export interface FilterState {
  families: FragranceFamily[]
  sort: SortKey
}

export function ProductFilters({ value, onChange, count, className, idPrefix = 'pf' }: { value: FilterState; onChange: (v: FilterState) => void; count: number; className?: string; idPrefix?: string }) {
  const toggle = (f: FragranceFamily) => onChange({ ...value, families: value.families.includes(f) ? value.families.filter((x) => x !== f) : [...value.families, f] })
  return (
    <div className={cn('flex flex-col gap-5 border-y border-line py-5 lg:flex-row lg:items-center lg:justify-between', className)}>
      <div className="flex min-w-0 items-center gap-4">
        <SlidersHorizontal size={16} className="hidden shrink-0 text-gold sm:block" aria-hidden="true" />
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by fragrance family">
          <button type="button" onClick={() => onChange({ ...value, families: [] })} aria-pressed={value.families.length === 0} className={cn('label shrink-0 border px-4 py-2.5 transition-colors', value.families.length === 0 ? 'border-gold bg-gold text-noir' : 'border-line text-stone hover:border-stone hover:text-ivory')}>
            All
          </button>
          {FAMILIES.map((f) => {
            const on = value.families.includes(f.id)
            return (
              <button key={f.id} type="button" onClick={() => toggle(f.id)} aria-pressed={on} className={cn('label inline-flex shrink-0 items-center gap-2 border px-4 py-2.5 transition-colors', on ? 'border-gold text-gold-light' : 'border-line text-stone hover:border-stone hover:text-ivory')} data-testid={`filter-${f.id}`}>
                {f.label}
                {on && <X size={12} aria-hidden="true" />}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex items-center justify-between gap-6 lg:justify-end">
        <p className="label text-stone" aria-live="polite" data-testid="result-count">{count} {count === 1 ? 'fragrance' : 'fragrances'}</p>
        <div className="flex items-center gap-3">
          <label htmlFor={`${idPrefix}-sort`} className="label text-stone">Sort</label>
          <select id={`${idPrefix}-sort`} value={value.sort} onChange={(e) => onChange({ ...value, sort: e.target.value as SortKey })} className="border border-line bg-noir-2 px-3 py-2.5 text-sm focus:border-gold focus:outline-none" data-testid="sort-select">
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
    </div>
  )
}
