import type { FragranceNotes } from '@/types'
import { cn } from '@/utils/cn'

const TIERS: { key: keyof FragranceNotes; label: string; hint: string }[] = [
  { key: 'top', label: 'Top notes', hint: 'First impression · 0–30 min' },
  { key: 'heart', label: 'Heart notes', hint: 'The character · 30 min–4 h' },
  { key: 'base', label: 'Base notes', hint: 'The lasting trail · 4 h+' },
]

export function NotesPyramid({ notes, className }: { notes: FragranceNotes; className?: string }) {
  return (
    <dl className={cn('divide-y divide-line border-y border-line', className)}>
      {TIERS.map((tier, i) => (
        <div key={tier.key} className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-1 py-4 sm:grid-cols-[9rem_1fr]">
          <dt className="flex items-center gap-3">
            <span className="font-serif text-lg text-gold" aria-hidden="true">{['I', 'II', 'III'][i]}</span>
            <span>
              <span className="label block text-ivory">{tier.label}</span>
              <span className="hidden text-[0.68rem] text-stone sm:block">{tier.hint}</span>
            </span>
          </dt>
          <dd className="text-sm text-stone">{notes[tier.key].join(' · ')}</dd>
        </div>
      ))}
    </dl>
  )
}
