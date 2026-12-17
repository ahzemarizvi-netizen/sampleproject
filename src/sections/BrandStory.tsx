import { useLayoutEffect, useRef } from 'react'
import { ButtonLink } from '@/components/common/Button'
import { SplitHeading } from '@/components/common/SplitHeading'
import { useReveal } from '@/animations/useReveal'
import { gsap, prefersReducedMotion } from '@/animations/gsap'

const PILLARS = [
  { k: '01', title: 'Rare materials', body: 'Oud, orris butter and tuberose absolute sourced from small growers and distilleries.' },
  { k: '02', title: 'Slow maceration', body: 'Every extrait rests for eight weeks before filtration, so the accord settles into depth.' },
  { k: '03', title: 'Hand-finished', body: 'Heavy glass, gold-plated zamac caps and silkscreened leaf, assembled by hand.' },
]

export function BrandStory() {
  const ref = useReveal<HTMLElement>()
  const parallax = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const amount = Number(el.dataset.parallax ?? 10)
        gsap.fromTo(el, { yPercent: -amount / 2 }, { yPercent: amount / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
      })
      gsap.fromTo('[data-mask]', { clipPath: 'inset(12% 12% 12% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '[data-mask]', start: 'top 85%', end: 'top 30%', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [ref])

  return (
    <section ref={ref} className="relative overflow-hidden py-24 md:py-36" aria-labelledby="story-title" id="story">
      <div className="container-luxe">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5 lg:pt-20">
            <p className="eyebrow mb-6" data-reveal>Our story</p>
            <SplitHeading text="More than a fragrance. An identity." className="heading-xl" />
            <div id="story-title" className="sr-only">More than a fragrance. An identity.</div>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-ivory/90 font-serif italic" data-reveal>
              “A scent is the most intimate thing you can wear. It arrives before you, and it stays long after you leave.”
            </p>
            <p className="mt-6 max-w-md text-stone" data-reveal>
              NOIRÉ was born from a simple conviction: that true luxury is felt, not announced. Our perfumers compose in the half-light — where smoke, resin and night-blooming flowers reveal their most beautiful facets.
            </p>
            <div className="mt-10" data-reveal><ButtonLink to="/about" variant="outline">Read our story</ButtonLink></div>
          </div>

          <div className="relative lg:col-span-7">
            <div data-mask className="relative aspect-[3/2] overflow-hidden bg-noir-2">
              <div ref={parallax} data-parallax="14" className="absolute -inset-y-[8%] inset-x-0">
                <img src="/images/story/atelier-1600.webp" srcSet="/images/story/atelier-800.webp 800w, /images/story/atelier-1600.webp 1600w" sizes="(min-width: 1024px) 58vw, 100vw" width={1600} height={1067} loading="lazy" decoding="async" alt="Three NOIRÉ bottles — Velvet Noir, NOIRÉ Oud and Golden Elixir — standing together in warm studio light" className="h-full w-full object-cover" />
              </div>
            </div>
            <div className="relative mt-6 ml-auto w-[58%] sm:-mt-32 sm:w-[42%]" data-reveal>
              <div className="aspect-[4/5] overflow-hidden border-8 border-noir bg-noir-2">
                <div data-parallax="18" className="h-[118%] -translate-y-[9%]">
                  <img src="/images/story/elixir-600.webp" srcSet="/images/story/elixir-600.webp 600w, /images/story/elixir-1200.webp 1200w" sizes="(min-width: 1024px) 24vw, 58vw" width={600} height={750} loading="lazy" decoding="async" alt="Close-up of the Golden Elixir orb bottle and its polished gold cap among drifting gold light" className="h-full w-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-24 grid gap-px border-y border-line bg-line md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.k} className="bg-noir py-10 md:px-10 md:first:pl-0" data-reveal>
              <p className="font-serif text-5xl text-gold/80">{p.k}</p>
              <h3 className="mt-5 font-serif text-2xl">{p.title}</h3>
              <p className="mt-3 text-sm text-stone">{p.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
