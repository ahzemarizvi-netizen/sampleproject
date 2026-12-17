import { useState } from 'react'
import { Mail, MapPin, Clock, CheckCircle2, Info, AlertCircle } from 'lucide-react'
import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { TextArea, TextField, SelectField } from '@/components/forms/TextField'
import { Button } from '@/components/common/Button'
import { DemoNotice } from '@/components/common/DemoNotice'
import { required, validateAll, validateEmail } from '@/utils/validation'
import { submitJson } from '@/utils/submit'
import { SITE } from '@/data/site'

type Field = 'name' | 'email' | 'topic' | 'message'
const EMPTY: Record<Field, string> = { name: '', email: '', topic: '', message: '' }
const VALIDATORS = {
  name: required('Your name'),
  email: validateEmail,
  topic: required('A topic'),
  message: (v: string) => (v.trim().length < 10 ? 'Please write a message of at least 10 characters.' : undefined),
}

export default function ContactPage() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'not-configured' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const set = (k: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }))
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const errs = validateAll(values, VALIDATORS)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus('loading')
    const r = await submitJson(import.meta.env.VITE_CONTACT_ENDPOINT, values)
    if (r.status === 'sent') {
      setStatus('sent')
      setValues(EMPTY)
    } else if (r.status === 'not-configured') setStatus('not-configured')
    else {
      setStatus('error')
      setErrorMsg(r.message)
    }
  }

  return (
    <>
      <Seo title="Contact" description="Contact the NOIRÉ concierge for fragrance advice, orders and private appointments." />
      <PageHeader eyebrow="Client care" title="The concierge." intro="Personal fragrance advice, order questions or a private appointment — we would be delighted to hear from you." crumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />
      <section className="container-luxe grid gap-16 py-16 md:py-24 lg:grid-cols-12">
        <aside className="space-y-10 lg:col-span-4" aria-label="Contact details">
          {[
            { icon: Mail, title: 'Write to us', body: SITE.email },
            { icon: Clock, title: 'Hours', body: 'Monday – Saturday, 10:00 – 19:00' },
            { icon: MapPin, title: 'Atelier', body: 'Visits by appointment only' },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="flex gap-4">
              <Icon size={18} className="mt-1 text-gold" aria-hidden="true" />
              <div>
                <h2 className="label text-ivory">{title}</h2>
                <p className="mt-1 text-stone">{body}</p>
              </div>
            </div>
          ))}
          <DemoNotice>The contact details above are placeholders for this portfolio demo.</DemoNotice>
        </aside>

        <div className="lg:col-span-7 lg:col-start-6">
          <form onSubmit={onSubmit} noValidate className="grid gap-8 sm:grid-cols-2" aria-label="Contact form" data-testid="contact-form">
            <TextField label="Full name" name="name" autoComplete="name" required value={values.name} onChange={set('name')} error={errors.name} />
            <TextField label="Email" name="email" type="email" autoComplete="email" required value={values.email} onChange={set('email')} error={errors.email} />
            <SelectField label="Topic" name="topic" required value={values.topic} onChange={set('topic')} error={errors.topic} className="sm:col-span-2">
              <option value="">Choose a topic…</option>
              <option>Fragrance advice</option>
              <option>An existing order</option>
              <option>Private appointment</option>
              <option>Press &amp; partnerships</option>
            </SelectField>
            <TextArea label="Message" name="message" required value={values.message} onChange={set('message')} error={errors.message} className="sm:col-span-2" />
            <div className="flex flex-col gap-5 sm:col-span-2">
              <Button type="submit" size="lg" disabled={status === 'loading'} className="w-full sm:w-fit">{status === 'loading' ? 'Sending…' : 'Send message'}</Button>
              <div aria-live="polite">
                {status === 'sent' && <p className="flex items-center gap-2 text-sm text-success"><CheckCircle2 size={16} aria-hidden="true" /> Thank you — the concierge will reply within one business day.</p>}
                {status === 'not-configured' && (
                  <p className="flex items-start gap-2 text-sm text-stone" data-testid="contact-demo">
                    <Info size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                    <span>Your message is valid, but this demo has no messaging service connected — it was <strong className="text-ivory">not</strong> sent. Connect an endpoint via VITE_CONTACT_ENDPOINT to enable delivery.</span>
                  </p>
                )}
                {status === 'error' && <p className="flex items-center gap-2 text-sm text-danger" role="alert"><AlertCircle size={16} aria-hidden="true" /> {errorMsg}</p>}
              </div>
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
