import { cn } from '@/utils/cn'
import { SplitHeading } from './SplitHeading'

export function SectionHeading({ eyebrow, title, intro, align = 'left', id, className }: { eyebrow?: string; title: string; intro?: string; align?: 'left' | 'center'; id?: string; className?: string }) {
  return (
    <header className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className={cn('eyebrow mb-5 flex items-center gap-4', align === 'center' && 'justify-center')} data-reveal>
          <span className="h-px w-8 bg-gold/70" aria-hidden="true" />
          {eyebrow}
        </p>
      )}
      <div id={id}>
        <SplitHeading text={title} className="heading-lg text-ivory" />
      </div>
      {intro && (
        <p className="mt-6 max-w-xl text-stone" data-reveal style={align === 'center' ? { marginInline: 'auto' } : undefined}>
          {intro}
        </p>
      )}
    </header>
  )
}
