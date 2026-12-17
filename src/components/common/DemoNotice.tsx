import { Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export function DemoNotice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div role="note" className={cn('flex items-start gap-3 border border-gold/30 bg-gold/[0.05] px-4 py-3 text-[0.8rem] leading-relaxed text-stone', className)}>
      <Info size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
