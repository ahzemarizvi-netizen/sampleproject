import { forwardRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/utils/cn'

type Variant = 'primary' | 'outline' | 'ghost'
type Size = 'md' | 'lg' | 'sm'

const base =
  'relative inline-flex items-center justify-center gap-3 overflow-hidden whitespace-nowrap font-sans text-[0.7rem] font-semibold uppercase tracking-[0.24em] transition-colors duration-500 ease-[cubic-bezier(.22,1,.36,1)] disabled:cursor-not-allowed disabled:opacity-40 select-none'
const variants: Record<Variant, string> = {
  primary: 'bg-gold text-noir hover:bg-gold-light',
  outline: 'border border-gold/60 text-ivory hover:border-gold-light hover:text-gold-light',
  ghost: 'text-ivory hover:text-gold-light',
}
const sizes: Record<Size, string> = {
  sm: 'h-10 px-5',
  md: 'h-12 px-7',
  lg: 'h-14 px-9',
}

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', className?: string) => cn(base, variants[variant], sizes[size], className)

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: Variant
  size?: Size
  children: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', className, children, type = 'button', ...rest }, ref) {
  return (
    <motion.button ref={ref} type={type} whileTap={{ scale: 0.97 }} className={buttonClass(variant, size, className)} {...rest}>
      <span className="relative z-10 inline-flex items-center gap-3">{children}</span>
    </motion.button>
  )
})

const MotionLink = motion.create(Link)

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children, ...rest }: { to: string; variant?: Variant; size?: Size; className?: string; children: ReactNode } & Omit<React.ComponentProps<typeof Link>, 'to' | 'className' | 'children'>) {
  return (
    <MotionLink to={to} whileTap={{ scale: 0.97 }} className={buttonClass(variant, size, className)} {...(rest as object)}>
      <span className="relative z-10 inline-flex items-center gap-3">{children}</span>
    </MotionLink>
  )
}
