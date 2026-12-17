import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { FragranceFinder } from '@/sections/FragranceFinder'
import { FAMILIES } from '@/data/families'
import { useReveal } from '@/animations/useReveal'

export default function DiscoverPage() {
  const ref = useReveal<HTMLElement>()
  return (
    <>
      <Seo title="Discover" description="Find your NOIRÉ signature with our interactive fragrance finder — explore woody, floral, oriental, fresh, citrus and spicy families." />
      <PageHeader eyebrow="Discover" title="Find your signature." intro="Select the families that move you and we will reveal the NOIRÉ extraits that speak your language." crumbs={[{ label: 'Home', to: '/' }, { label: 'Discover' }]} />
      <FragranceFinder headingLevel="h1" />
      <section ref={ref} className="border-t border-line bg-noir-2 py-20 md:py-28" aria-labelledby="glossary-title">
        <div className="container-luxe">
          <h2 id="glossary-title" className="heading-lg" data-reveal>A glossary of families</h2>
          <dl className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {FAMILIES.map((f) => (
              <div key={f.id} className="border-t border-line pt-6" data-reveal>
                <dt className="font-serif text-2xl text-gold-light">{f.label}</dt>
                <dd className="mt-3 text-sm text-stone">{f.description}</dd>
                <dd className="label mt-4 text-[0.6rem] text-ivory/70">{f.keyNotes.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  )
}
