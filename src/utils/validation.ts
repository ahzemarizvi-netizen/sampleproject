export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const validateEmail = (value: string): string | undefined => {
  const v = value.trim()
  if (!v) return 'Please enter your email address.'
  if (v.length > 254 || !EMAIL_RE.test(v)) return 'Please enter a valid email address, e.g. name@domain.com.'
  return undefined
}

export const required = (label: string) => (value: string) => (value.trim() ? undefined : `${label} is required.`)

export const validatePhone = (value: string) => {
  const v = value.trim()
  if (!v) return 'Phone number is required.'
  const digits = v.replace(/[^\d]/g, '')
  if (!/^[+\d][\d\s().-]*$/.test(v) || digits.length < 7 || digits.length > 15) return 'Please enter a valid phone number.'
  return undefined
}

export const validatePostal = (value: string) => {
  const v = value.trim()
  if (!v) return 'Postal code is required.'
  if (!/^[A-Za-z0-9][A-Za-z0-9 -]{1,9}$/.test(v)) return 'Please enter a valid postal code.'
  return undefined
}

export type Validators<T extends string> = Partial<Record<T, (value: string) => string | undefined>>

export function validateAll<T extends string>(values: Record<T, string>, validators: Validators<T>) {
  const errors: Partial<Record<T, string>> = {}
  for (const key of Object.keys(validators) as T[]) {
    const err = validators[key]?.(values[key] ?? '')
    if (err) errors[key] = err
  }
  return errors
}
