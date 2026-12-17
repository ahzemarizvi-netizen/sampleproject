import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, AlertCircle, Info } from 'lucide-react'
import { validateEmail } from '@/utils/validation'
import { submitJson } from '@/utils/submit'
import { cn } from '@/utils/cn'

type State = { kind: 'idle' } | { kind: 'loading' } | { kind: 'success' } | { kind: 'not-configured'; email: string } | { kind: 'error'; message: string }

/**
 * Newsletter signup with validation. Only shows success when a real configured endpoint
 * accepted the request (VITE_NEWSLETTER_ENDPOINT); otherwise it says plainly that nothing was sent.
 */
export function NewsletterForm({ compact = false, className }: { compact?: boolean; className?: string }) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState<string>()
  const [state, setState] = useState<State>({ kind: 'idle' })

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validateEmail(email) ?? (!compact && !consent ? 'Please confirm you would like to receive emails from NOIRÉ.' : undefined)
    setError(err)
    if (err) {
      setState({ kind: 'idle' })
      return
    }
    setState({ kind: 'loading' })
    const result = await submitJson(import.meta.env.VITE_NEWSLETTER_ENDPOINT, { email: email.trim() })
    if (result.status === 'sent') {
      setState({ kind: 'success' })
      setEmail('')
    } else if (result.status === 'not-configured') setState({ kind: 'not-configured', email: email.trim() })
    else setState({ kind: 'error', message: result.message })
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cn('w-full', className)} aria-describedby={`${id}-status`}>
      <div className={cn('flex items-end gap-3 border-b transition-colors', error ? 'border-danger' : 'border-line focus-within:border-gold')}>
        <div className="flex-1">
          <label htmlFor={`${id}-email`} className={cn('label text-stone', compact && 'sr-only')}>Email address</label>
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (error) setError(undefined) }}
            placeholder="your@email.com"
            className={cn('w-full bg-transparent py-3 placeholder:text-stone/50 focus:outline-none', compact ? 'text-sm' : 'font-serif text-2xl')}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
          />
        </div>
        <button type="submit" disabled={state.kind === 'loading'} className={cn('label mb-2 inline-flex items-center gap-2 py-2 text-gold transition-colors hover:text-gold-light disabled:opacity-50')} aria-label={compact ? 'Subscribe to the newsletter' : undefined}>
          {!compact && (state.kind === 'loading' ? 'Sending…' : 'Subscribe')}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      {!compact && (
        <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs text-stone">
          <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (error) setError(undefined) }} className="mt-0.5 h-4 w-4 shrink-0 accent-[#C6A15B]" />
          <span>I would like to receive news, launches and private invitations from NOIRÉ. Unsubscribe at any time.</span>
        </label>
      )}
      <div id={`${id}-status`} aria-live="polite" className="min-h-6">
        <AnimatePresence mode="wait">
          {error && (
            <motion.p key="err" id={`${id}-error`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex items-center gap-2 text-xs text-danger" role="alert">
              <AlertCircle size={14} aria-hidden="true" /> {error}
            </motion.p>
          )}
          {!error && state.kind === 'success' && (
            <motion.p key="ok" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex items-center gap-2 text-xs text-success">
              <CheckCircle2 size={14} aria-hidden="true" /> Welcome to the world of NOIRÉ. Please check your inbox to confirm.
            </motion.p>
          )}
          {!error && state.kind === 'not-configured' && (
            <motion.p key="demo" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex items-start gap-2 text-xs text-stone" data-testid="newsletter-demo">
              <Info size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
              <span>“{state.email}” looks valid, but this demo is not connected to an email service — you have <strong className="text-ivory">not</strong> been subscribed and nothing was sent.</span>
            </motion.p>
          )}
          {!error && state.kind === 'error' && (
            <motion.p key="fail" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 flex items-center gap-2 text-xs text-danger" role="alert">
              <AlertCircle size={14} aria-hidden="true" /> {state.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  )
}
