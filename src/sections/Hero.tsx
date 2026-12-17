import { Suspense, lazy, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { ButtonLink } from '@/components/common/Button'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { useDeviceTier } from '@/hooks/useDeviceTier'
import { useIsVisible } from '@/hooks/useInView'
import { usePreload } from '@/store/preload'
import { useBottleInput } from '@/three/controls/useBottleInput'
import { gsap, ScrollTrigger } from '@/animations/gsap'
import { getProductById, productImage } from '@/data/products'

const HeroScene = lazy(() => import('@/three/scenes/HeroScene'))
const OUD = getProductById('noire-oud')!

export function Hero() {
  const { tier, reduced } = useDeviceTier()
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const scroll = useRef(0)
  const input = useBottleInput(stage, tier !== 'static')
  const visible = useIsVisible(section)
  const revealed = usePreload((s) => s.revealed)
  const complete = usePreload((s) => s.complete)
  const [sceneFailed, setSceneFailed] = useState(false)
  const use3D = tier !== 'static' && !sceneFailed

  // Scroll progress drives the bottle as the hero leaves the viewport.
  useLayoutEffect(() => {
    if (!section.current) return
    const st = ScrollTrigger.create({ trigger: section.current, start: 'top top', end: 'bottom top', onUpdate: (self) => { scroll.current = self.progress } })
    return () => st.kill()
  }, [])

  // Static tier never loads the 3D scene, so mark the milestone immediately.
  useLayoutEffect(() => {
    if (!use3D) complete('scene')
  }, [use3D, complete])

  // GSAP entrance once the preloader has lifted.
  useLayoutEffect(() => {
    const root = section.current
    if (!root || !revealed) return
    if (reduced) {
      gsap.set(root.querySelectorAll('[data-hero]'), { autoAlpha: 1 })
      return
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.fromTo('[data-hero="eyebrow"]', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 0.3)
        .fromTo('[data-hero="title"] .line > span', { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: 0.12 }, 0.45)
        .set('[data-hero="title"]', { autoAlpha: 1 }, 0.45)
        .fromTo('[data-hero="copy"]', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.4 }, 0.9)
        .fromTo('[data-hero="cta"] > *', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 1.05)
        .fromTo('[data-hero="aside"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6 }, 1.3)
        .fromTo('[data-hero="rule"]', { scaleX: 0 }, { scaleX: 1, duration: 1.8, transformOrigin: 'left center' }, 0.6)
      // Content drifts up and fades as you scroll away.
      gsap.to('[data-hero="content"]', { yPercent: -18, autoAlpha: 0.15, ease: 'none', scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [revealed, reduced])

  return (
    <section ref={section} className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-noir" aria-labelledby="hero-title">
      {/* Stage: WebGL scene or a high-quality static fallback */}
      <div ref={stage} className="absolute inset-0 cursor-grab touch-pan-y" data-testid="hero-stage">
        {use3D ? (
          <Suspense fallback={null}>
            <ErrorBoundary onError={() => setSceneFailed(true)}>
              <HeroScene quality={tier === 'high' ? 'ultra' : 'lite'} reducedMotion={reduced} input={input} scroll={scroll} active={visible} onReady={() => complete('scene')} />
            </ErrorBoundary>
          </Suspense>
        ) : (
          <div className="absolute inset-0 grid place-items-center" data-testid="hero-static">
            <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#2b2219_0%,#100e0c_45%,#080808_75%)]" />
            <p aria-hidden="true" className="text-gold-gradient absolute top-[38%] max-sm:top-[24%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[22vw] leading-none font-light tracking-[0.12em] opacity-80">NOIRÉ</p>
            <img src={productImage(OUD, 'front', 1200)} alt="" width={600} height={750} className="relative h-[72%] w-auto object-contain max-sm:h-[48%] max-sm:-translate-y-[38%]" style={{ maskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 60%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 50% 50% at 50% 50%, #000 60%, transparent 100%)' }} fetchPriority="high" />
          </div>
        )}
      </div>

      {/* Vignette + bottom fade into the page */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(8,8,8,0.7)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-noir via-noir/75 to-transparent sm:h-56" />

      <div data-hero="content" className="pointer-events-none relative z-10 flex h-full flex-col justify-end">
        <div className="container-luxe grid items-end gap-10 pb-12 md:pb-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p data-hero="eyebrow" className="eyebrow invisible mb-5 flex items-center gap-4">
              <span className="h-px w-10 bg-gold" aria-hidden="true" /> Maison de Parfum · Extraits
            </p>
            <h1 id="hero-title" data-hero="title" className="invisible font-serif text-[clamp(2.3rem,5.6vw,5.4rem)] leading-[0.98] font-light uppercase tracking-[0.02em]">
              <span className="sr-only">NOIRÉ — </span>
              <span className="line block overflow-hidden pb-[0.06em]"><span className="block">The Art of</span></span>
              <span className="line block overflow-hidden pb-[0.06em]"><span className="block text-gold-gradient italic normal-case">Leaving an</span></span>
              <span className="line block overflow-hidden pb-[0.06em]"><span className="block">Impression.</span></span>
            </h1>
            <p data-hero="copy" className="invisible mt-6 max-w-md text-stone">Discover a world of extraordinary fragrances.</p>
            <div data-hero="cta" className="pointer-events-auto mt-9 flex flex-wrap gap-3">
              <ButtonLink to="/collections" size="lg">Explore collection</ButtonLink>
              <ButtonLink to="/about" size="lg" variant="outline">Discover the brand</ButtonLink>
            </div>
          </div>
          <aside data-hero="aside" className="invisible hidden lg:col-span-5 lg:flex lg:flex-col lg:items-end lg:text-right" aria-label="Featured fragrance">
            <p className="label text-gold">N° 01 — Signature</p>
            <p className="mt-2 font-serif text-3xl">NOIRÉ OUD</p>
            <p className="mt-1 max-w-xs text-sm text-stone">Smoked oud, saffron and black leather.</p>
            <div data-hero="rule" className="mt-6 h-px w-48 bg-gold/60" aria-hidden="true" />
            <p className="label mt-4 text-stone">{use3D ? 'Drag to turn the bottle' : 'Extrait de Parfum · 100 ml'}</p>
          </aside>
        </div>
        <a href="#signature" className="pointer-events-auto absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-stone transition-colors hover:text-gold-light xl:flex" aria-label="Scroll to the Signature Collection">
          <span className="label text-[0.58rem]">Scroll</span>
          <span className="relative h-12 w-px overflow-hidden bg-line" aria-hidden="true">
            <span className="absolute inset-0 bg-gold motion-safe:animate-[scrollCue_2.4s_ease-in-out_infinite]" />
          </span>
          <ArrowDown size={12} className="sr-only" />
        </a>
      </div>
    </section>
  )
}
