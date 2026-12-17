import type { ReactNode } from 'react'
import { useReveal } from '@/animations/useReveal'
import { SplitHeading } from './SplitHeading'
import { Breadcrumbs } from './Breadcrumbs'

export function PageHeader({ eyebrow, title, intro, crumbs, children }: { eyebrow: string; title: string; intro?: string; crumbs?: { label: string; to?: string }[]; children?: ReactNode }) {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="relative overflow-hidden border-b border-line pt-36 pb-14 md:pt-44 md:pb-20">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-[50%] bg-gold/[0.07] blur-[120px]" />
      <div className="container-luxe relative">
        {crumbs && <div className="mb-10" data-reveal><Breadcrumbs items={crumbs} /></div>}
        <p className="eyebrow mb-5" data-reveal>{eyebrow}</p>
        <SplitHeading as="h1" text={title} className="heading-xl max-w-5xl" />
        {intro && <p className="mt-6 max-w-2xl text-stone" data-reveal>{intro}</p>}
        {children}
      </div>
    </section>
  )
}
