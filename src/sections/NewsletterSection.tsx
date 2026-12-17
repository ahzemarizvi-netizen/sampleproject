import { NewsletterForm } from '@/components/forms/NewsletterForm'
import { SplitHeading } from '@/components/common/SplitHeading'
import { useReveal } from '@/animations/useReveal'

export function NewsletterSection() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} className="relative overflow-hidden border-t border-line py-24 md:py-36 grain" aria-labelledby="newsletter-title" id="newsletter">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(198,161,91,0.16),transparent_60%)]" />
      <div className="container-luxe relative grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <p className="eyebrow mb-6" data-reveal>The NOIRÉ letter</p>
          <SplitHeading text="Enter the world of NOIRÉ." className="heading-xl" />
          <div id="newsletter-title" className="sr-only">Enter the world of NOIRÉ.</div>
          <p className="mt-6 max-w-md text-stone" data-reveal>Private previews of new extraits, atelier stories and invitations to intimate fragrance evenings.</p>
        </div>
        <div className="lg:col-span-5 lg:col-start-8" data-reveal>
          <NewsletterForm />
        </div>
      </div>
    </section>
  )
}
