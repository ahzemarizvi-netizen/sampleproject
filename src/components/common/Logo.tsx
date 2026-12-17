import { Link } from 'react-router'
import { cn } from '@/utils/cn'

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} aria-label="NOIRÉ — home" className={cn('group inline-flex items-baseline font-serif text-ivory', className)}>
      <span className="text-[1.55rem] leading-none tracking-[0.42em] transition-colors duration-500 group-hover:text-gold-light">NOIRÉ</span>
    </Link>
  )
}
