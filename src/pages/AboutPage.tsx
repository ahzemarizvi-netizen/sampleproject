import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { SplitHeading } from '@/components/common/SplitHeading'
import { ButtonLink } from '@/components/common/Button'
import { useReveal } from '@/animations/useReveal'

const TIMELINE = [
  { year: '2024', title: 'The first accord', body: 'NOIRÉ OUD is composed in a small atelier — smoke, leather and Cambodian oud — and the house is founded around it.' },
  { year: '2024', title: 'Golden Elixir', body: 'A luminous amber follows, introducing the orb flacon and its domed gold cap.' },
  { year: '2025', title: 'Florals in shadow', body: 'Velvet Noir and Midnight Bloom bring iris, plum, tuberose and jasmine into the collection.' },
  { year: '2026', title: 'A wider palette', body: 'Ambre Soleil, Cèdre Blanc, Safran Rouge and Néroli d’Azur complete a wardrobe of eight extraits.' },
]

const VALUES = [
  { title: 'Restraint', body: 'We remove until only the essential remains. Every material must earn its place in the formula.' },
  { title: 'Craft', body: 'Eight-week maceration, cold filtration and bottles finished by hand — slowness is our luxury.' },
  { title: 'Intimacy', body: 'Our fragrances are composed to be discovered at close range, revealing themselves over hours.' },
]

export default function AboutPage() {
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref}>
      <Seo title="Our Story" description="The story of NOIRÉ, a maison de parfum devoted to rare materials, slow craft and the art of leaving an impression." />
      <PageHeader eyebrow="Our story" title="More than a fragrance. An identity." intro="NOIRÉ is a maison de parfum devoted to the moments that linger — composed in half-light, finished by hand, worn close to the skin." crumbs={[{ label: 'Home', to: '/' }, { label: 'Our Story' }]} />

      <section className="container-luxe grid gap-14 py-20 md:py-32 lg:grid-cols-12" aria-labelledby="manifesto">
        <div className="lg:col-span-6">
          <div className="aspect-[4/5] overflow-hidden bg-noir-2" data-reveal>
            <img src="/images/story/oud-1200.webp" srcSet="/images/story/oud-600.webp 600w, /images/story/oud-1200.webp 1200w" sizes="(min-width: 1024px) 45vw, 100vw" width={1200} height={1500} alt="The NOIRÉ Oud flacon in deep shadow with drifting particles of gold light" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
        <div className="flex flex-col justify-center lg:col-span-5 lg:col-start-8">
          <p className="eyebrow mb-6" data-reveal>Manifesto</p>
          <SplitHeading text="Luxury is felt, not announced." className="heading-lg" />
          <div id="manifesto" className="sr-only">Manifesto</div>
          <div className="mt-8 space-y-5 text-stone" data-reveal>
            <p>We believe a fragrance should be an extension of the person who wears it — never a costume. That is why NOIRÉ compositions are built around a single, extraordinary material, surrounded only by what lets it shine.</p>
            <p>Our perfumers work in the half-light, where smoke, resin and night-blooming flowers reveal their most intimate facets. The result is a collection of extraits that unfold slowly and stay with you — and with those you meet.</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-noir-2 py-20 md:py-28" aria-labelledby="values-title">
        <div className="container-luxe">
          <h2 id="values-title" className="heading-lg" data-reveal>What we stand for</h2>
          <div className="mt-14 grid gap-px bg-line md:grid-cols-3">
            {VALUES.map((v, i) => (
              <div key={v.title} className="bg-noir-2 py-10 md:px-10 md:first:pl-0" data-reveal>
                <p className="font-serif text-5xl text-gold/80">0{i + 1}</p>
                <h3 className="mt-5 font-serif text-3xl">{v.title}</h3>
                <p className="mt-3 text-sm text-stone">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-luxe py-20 md:py-32" aria-labelledby="timeline-title">
        <h2 id="timeline-title" className="heading-lg" data-reveal>The house, so far</h2>
        <ol className="mt-14 border-l border-line">
          {TIMELINE.map((t) => (
            <li key={t.title} className="relative pb-12 pl-8 md:pl-14" data-reveal>
              <span className="absolute top-2 -left-[5px] h-[9px] w-[9px] rotate-45 bg-gold" aria-hidden="true" />
              <p className="label text-gold">{t.year}</p>
              <h3 className="mt-2 font-serif text-3xl">{t.title}</h3>
              <p className="mt-2 max-w-xl text-stone">{t.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-xl text-xs text-stone/80" data-reveal>NOIRÉ is a fictional brand created by Pixelora Studio as a portfolio demonstration.</p>
        <div className="mt-10 flex flex-wrap gap-3" data-reveal>
          <ButtonLink to="/collections">Explore the collection</ButtonLink>
          <ButtonLink to="/discover" variant="outline">Find your fragrance</ButtonLink>
        </div>
      </section>
    </div>
  )
}
