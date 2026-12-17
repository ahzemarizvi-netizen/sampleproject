import { useId, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface BaseProps {
  label: string
  error?: string
  hint?: string
  className?: string
}

export function TextField({ label, error, hint, className, id, ...rest }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId()
  const fieldId = id ?? auto
  const describedBy = [error && `${fieldId}-error`, hint && `${fieldId}-hint`].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('flex flex-col', className)}>
      <label htmlFor={fieldId} className="label text-stone">
        {label}
        {rest.required && <span className="text-gold" aria-hidden="true"> *</span>}
      </label>
      <input id={fieldId} className="field" aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...rest} />
      {hint && !error && <p id={`${fieldId}-hint`} className="mt-1.5 text-xs text-stone/80">{hint}</p>}
      {error && <p id={`${fieldId}-error`} className="mt-1.5 text-xs text-danger" role="alert">{error}</p>}
    </div>
  )
}

export function TextArea({ label, error, className, id, ...rest }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId()
  const fieldId = id ?? auto
  return (
    <div className={cn('flex flex-col', className)}>
      <label htmlFor={fieldId} className="label text-stone">
        {label}
        {rest.required && <span className="text-gold" aria-hidden="true"> *</span>}
      </label>
      <textarea id={fieldId} className="field min-h-32 resize-y" aria-invalid={error ? true : undefined} aria-describedby={error ? `${fieldId}-error` : undefined} {...rest} />
      {error && <p id={`${fieldId}-error`} className="mt-1.5 text-xs text-danger" role="alert">{error}</p>}
    </div>
  )
}

export function SelectField({ label, error, className, id, children, ...rest }: BaseProps & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId()
  const fieldId = id ?? auto
  return (
    <div className={cn('flex flex-col', className)}>
      <label htmlFor={fieldId} className="label text-stone">
        {label}
        {rest.required && <span className="text-gold" aria-hidden="true"> *</span>}
      </label>
      <select id={fieldId} className="field appearance-none bg-[length:12px] bg-[right_center] bg-no-repeat pr-6 [&>option]:bg-noir-2" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' fill='none' stroke='%23C6A15B' stroke-width='1.2'/%3E%3C/svg%3E\")" }} aria-invalid={error ? true : undefined} aria-describedby={error ? `${fieldId}-error` : undefined} {...rest}>
        {children}
      </select>
      {error && <p id={`${fieldId}-error`} className="mt-1.5 text-xs text-danger" role="alert">{error}</p>}
    </div>
  )
}
