import { SIGNATURE_PRODUCTS } from '@/data/products'
import { ProductCard } from '@/components/products/ProductCard'
import { SectionHeading } from '@/components/common/SectionHeading'
import { ButtonLink } from '@/components/common/Button'
import { useReveal } from '@/animations/useReveal'

export function SignatureCollection() {
  const ref = useReveal<HTMLElement>()
  return (
    <section ref={ref} id="signature" className="relative py-24 md:py-36" aria-labelledby="signature-title">
      <div className="container-luxe">
        <div className="mb-14 flex flex-col gap-8 md:mb-20 md:flex-row md:items-end md:justify-between">
          <SectionHeading id="signature-title" eyebrow="N° 01 — 04" title="The Signature Collection" intro="Four extraits that define the house. Each composed around a single rare material and finished by hand." />
          <div data-reveal><ButtonLink to="/collections" variant="outline">View all fragrances</ButtonLink></div>
        </div>
        <div className="-mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-14 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4" role="list" aria-label="Signature fragrances">
          {SIGNATURE_PRODUCTS.map((p, i) => (
            <div key={p.id} role="listitem" className={`w-[78%] shrink-0 snap-start sm:w-auto ${i % 2 === 1 ? 'lg:mt-16' : ''}`}>
              <ProductCard product={p} index={i} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
