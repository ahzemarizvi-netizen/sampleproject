import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { CheckCircle2, Lock, ShieldAlert } from 'lucide-react'
import { Seo } from '@/components/common/Seo'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { Button, ButtonLink } from '@/components/common/Button'
import { DemoNotice } from '@/components/common/DemoNotice'
import { ProductImage } from '@/components/common/ProductImage'
import { TextField, SelectField } from '@/components/forms/TextField'
import { CartSummary } from '@/components/cart/CartSummary'
import { useCart, getTotals, type ShippingMethod, type CartLine } from '@/store/cart'
import { getProductById } from '@/data/products'
import { SHIPPING } from '@/data/site'
import { required, validateAll, validateEmail, validatePhone, validatePostal } from '@/utils/validation'
import { formatPrice } from '@/utils/money'
import { EASE_LUXE } from '@/animations/motion'
import { cn } from '@/utils/cn'
import type { CartItem } from '@/types'

type Field = 'email' | 'phone' | 'firstName' | 'lastName' | 'address1' | 'address2' | 'city' | 'region' | 'postal' | 'country'
const EMPTY: Record<Field, string> = { email: '', phone: '', firstName: '', lastName: '', address1: '', address2: '', city: '', region: '', postal: '', country: 'United States' }
const VALIDATORS = {
  email: validateEmail,
  phone: validatePhone,
  firstName: required('First name'),
  lastName: required('Last name'),
  address1: required('Street address'),
  city: required('City'),
  region: required('State / region'),
  postal: validatePostal,
  country: required('Country'),
}
const COUNTRIES = ['United States', 'Canada', 'United Kingdom', 'France', 'Germany', 'Italy', 'United Arab Emirates', 'Saudi Arabia', 'Pakistan', 'Japan', 'Australia']

interface Confirmation {
  reference: string
  name: string
  email: string
  items: CartItem[]
  lines: CartLine[]
  method: ShippingMethod
}

export default function CheckoutPage() {
  const items = useCart((s) => s.items)
  const clear = useCart((s) => s.clear)
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field | 'ack', string>>>({})
  const [method, setMethod] = useState<ShippingMethod>('standard')
  const [ack, setAck] = useState(false)
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const summaryRef = useRef<HTMLHeadingElement>(null)
  const totals = useMemo(() => getTotals(items, method), [items, method])

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }
  const blur = (k: Field) => () => {
    const v = VALIDATORS[k as keyof typeof VALIDATORS]
    if (v && values[k]) setErrors((er) => ({ ...er, [k]: v(values[k]) }))
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errs: Partial<Record<Field | 'ack', string>> = validateAll(values, VALIDATORS)
    if (!ack) errs.ack = 'Please confirm you understand this is a demonstration order.'
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    // Demo only: nothing is transmitted or stored. A random reference is generated locally.
    const reference = `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    setConfirmation({ reference, name: values.firstName.trim(), email: values.email.trim(), items, lines: totals.lines, method })
    clear()
    window.scrollTo({ top: 0 })
    requestAnimationFrame(() => summaryRef.current?.focus())
  }

  if (confirmation) {
    return (
      <section className="container-luxe max-w-3xl py-36 md:py-44" data-testid="order-confirmation">
        <Seo title="Demo order confirmed" description="Your demonstration order summary." noindex />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_LUXE } }} className="text-center">
          <CheckCircle2 size={44} strokeWidth={1} className="mx-auto text-gold" aria-hidden="true" />
          <p className="eyebrow mt-6">Demonstration order</p>
          <h1 ref={summaryRef} tabIndex={-1} className="heading-lg mt-4 outline-none">Thank you, {confirmation.name}.</h1>
          <p className="mx-auto mt-5 max-w-lg text-stone">
            Your demo order <span className="text-ivory tabular-nums">{confirmation.reference}</span> has been recorded in this browser session only. No payment was taken, nothing will be shipped and no email has been sent to {confirmation.email}.
          </p>
        </motion.div>
        <div className="mt-14 border border-line bg-noir-2 p-6 sm:p-10">
          <h2 className="label text-gold">Order summary</h2>
          <ul className="mt-4 divide-y divide-line">
            {confirmation.lines.map((l) => {
              const p = getProductById(l.productId)!
              return (
                <li key={l.key} className="flex items-center justify-between gap-4 py-4 text-sm">
                  <span>{p.name} · {l.ml} ml × {l.quantity}</span>
                  <span className="tabular-nums">{formatPrice(l.lineCents)}</span>
                </li>
              )
            })}
          </ul>
          <CartSummary items={confirmation.items} method={confirmation.method} className="mt-4 border-t border-line pt-6" />
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/collections">Continue exploring</ButtonLink>
          <ButtonLink to="/" variant="outline">Return home</ButtonLink>
        </div>
      </section>
    )
  }

  if (totals.lines.length === 0) {
    return (
      <section className="container-luxe flex min-h-[70vh] flex-col items-center justify-center py-40 text-center" data-testid="checkout-empty">
        <Seo title="Checkout" description="NOIRÉ demo checkout." noindex />
        <h1 className="heading-lg">Your bag is empty</h1>
        <p className="mt-4 text-stone">Add a fragrance to begin the demo checkout.</p>
        <ButtonLink to="/collections" className="mt-8">Explore the collection</ButtonLink>
      </section>
    )
  }

  return (
    <>
      <Seo title="Checkout (Demo)" description="NOIRÉ demonstration checkout. No payment details are collected." noindex />
      <section className="container-luxe pt-28 pb-24 md:pt-36">
        <Breadcrumbs items={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <h1 className="heading-lg">Checkout</h1>
          <span className="label inline-flex items-center gap-2 border border-gold/40 px-3 py-2 text-gold"><ShieldAlert size={14} aria-hidden="true" /> Demo checkout</span>
        </div>
        <DemoNotice className="mt-6 max-w-3xl">
          This checkout is <strong className="text-ivory">demonstration functionality</strong>. It is not connected to a payment provider or backend: no order is placed, nothing is charged, and no payment card information is ever requested or stored.
        </DemoNotice>

        <div className="mt-12 grid gap-14 lg:grid-cols-12">
          <form onSubmit={onSubmit} noValidate className="space-y-14 lg:col-span-7" aria-label="Checkout" data-testid="checkout-form">
            <fieldset className="grid gap-8 sm:grid-cols-2">
              <legend className="mb-6 font-serif text-3xl">1. Contact</legend>
              <TextField label="Email" name="email" type="email" autoComplete="email" required value={values.email} onChange={set('email')} onBlur={blur('email')} error={errors.email} />
              <TextField label="Phone" name="phone" type="tel" autoComplete="tel" required value={values.phone} onChange={set('phone')} onBlur={blur('phone')} error={errors.phone} hint="For delivery updates only" />
            </fieldset>

            <fieldset className="grid gap-8 sm:grid-cols-2">
              <legend className="mb-6 font-serif text-3xl">2. Shipping address</legend>
              <TextField label="First name" name="firstName" autoComplete="given-name" required value={values.firstName} onChange={set('firstName')} error={errors.firstName} />
              <TextField label="Last name" name="lastName" autoComplete="family-name" required value={values.lastName} onChange={set('lastName')} error={errors.lastName} />
              <TextField label="Street address" name="address1" autoComplete="address-line1" required value={values.address1} onChange={set('address1')} error={errors.address1} className="sm:col-span-2" />
              <TextField label="Apartment, suite (optional)" name="address2" autoComplete="address-line2" value={values.address2} onChange={set('address2')} className="sm:col-span-2" />
              <TextField label="City" name="city" autoComplete="address-level2" required value={values.city} onChange={set('city')} error={errors.city} />
              <TextField label="State / region" name="region" autoComplete="address-level1" required value={values.region} onChange={set('region')} error={errors.region} />
              <TextField label="Postal code" name="postal" autoComplete="postal-code" required value={values.postal} onChange={set('postal')} onBlur={blur('postal')} error={errors.postal} />
              <SelectField label="Country" name="country" autoComplete="country-name" required value={values.country} onChange={set('country')} error={errors.country}>
                {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
              </SelectField>
            </fieldset>

            <fieldset>
              <legend className="mb-6 font-serif text-3xl">3. Delivery</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {([
                  ['standard', 'Standard', '3–5 business days', totals.qualifiesFree ? 'Complimentary' : formatPrice(SHIPPING.standardCents)],
                  ['express', 'Express', '1–2 business days', formatPrice(SHIPPING.expressCents)],
                ] as const).map(([value, label, eta, price]) => (
                  <label key={value} className={cn('flex cursor-pointer items-start gap-4 border p-5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-gold-light', method === value ? 'border-gold bg-gold/5' : 'border-line hover:border-stone')}>
                    <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="mt-1 accent-[#C6A15B]" />
                    <span className="flex-1">
                      <span className="block text-ivory">{label}</span>
                      <span className="block text-xs text-stone">{eta}</span>
                    </span>
                    <span className="text-sm text-gold tabular-nums">{price}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-6 font-serif text-3xl">4. Payment</legend>
              <div className="flex items-start gap-4 border border-dashed border-line p-6 text-sm text-stone">
                <Lock size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                <p>Payment is <strong className="text-ivory">not available</strong> in this demo. In production, this step would hand off to a PCI-compliant provider’s hosted payment form (for example Stripe Checkout) — card details would never touch this frontend.</p>
              </div>
              <label className="mt-6 flex cursor-pointer items-start gap-3 text-sm text-stone">
                <input type="checkbox" name="ack" checked={ack} onChange={(e) => { setAck(e.target.checked); setErrors((er) => ({ ...er, ack: undefined })) }} className="mt-1 h-4 w-4 accent-[#C6A15B]" aria-invalid={errors.ack ? true : undefined} aria-describedby={errors.ack ? 'ack-error' : undefined} />
                <span>I understand this is a demonstration: no order will be processed, charged or shipped.</span>
              </label>
              {errors.ack && <p id="ack-error" className="mt-2 text-xs text-danger" role="alert">{errors.ack}</p>}
            </fieldset>

            <Button type="submit" size="lg" className="w-full" data-testid="place-order">Place demo order — {formatPrice(totals.totalCents)}</Button>
          </form>

          <aside className="lg:col-span-4 lg:col-start-9" aria-labelledby="order-summary-title">
            <div className="border border-line bg-noir-2 p-6 sm:p-8 lg:sticky lg:top-28">
              <h2 id="order-summary-title" className="font-serif text-3xl">Order summary</h2>
              <ul className="mt-6 space-y-4">
                {totals.lines.map((l) => {
                  const p = getProductById(l.productId)!
                  return (
                    <li key={l.key} className="flex items-center gap-4">
                      <span className="relative h-20 w-16 shrink-0 bg-noir">
                        <ProductImage product={p} sizes="64px" alt="" />
                        <span className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.6rem] font-bold text-noir">{l.quantity}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <Link to={`/product/${p.slug}`} className="block truncate font-serif text-lg hover:text-gold-light">{p.name}</Link>
                        <span className="text-xs text-stone">{l.ml} ml</span>
                      </span>
                      <span className="text-sm tabular-nums">{formatPrice(l.lineCents)}</span>
                    </li>
                  )
                })}
              </ul>
              <CartSummary items={items} method={method} className="mt-8 border-t border-line pt-6" />
              <Link to="/cart" className="label mt-6 inline-block text-gold hover:text-gold-light">Edit bag</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
