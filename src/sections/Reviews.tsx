import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, type PanInfo } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { Link } from 'react-router'
import { SAMPLE_REVIEWS } from '@/data/reviews'
import { getProductById } from '@/data/products'
import { StarRating } from '@/components/common/StarRating'
import { SectionHeading } from '@/components/common/SectionHeading'
import { useReveal } from '@/animations/useReveal'
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery'
import { EASE_LUXE } from '@/animations/motion'
import { cn } from '@/utils/cn'

const AUTOPLAY_MS = 7000

export function Reviews() {
  const ref = useReveal<HTMLElement>()
  const [[index, dir], setState] = useState<[number, number]>([0, 1])
  const [paused, setPaused] = useState(false)
  const reduced = usePrefersReducedMotion()
  const timer = useRef<number | undefined>(undefined)
  const n = SAMPLE_REVIEWS.length
  const go = useCallback((delta: number) => setState(([i]) => [(i + delta + n) % n, delta]), [n])
  const review = SAMPLE_REVIEWS[index]
  const product = getProductById(review.productId)

  useEffect(() => {
    if (paused || reduced) return
    timer.current = window.setTimeout(() => go(1), AUTOPLAY_MS)
    return () => window.clearTimeout(timer.current)
  }, [index, paused, reduced, go])

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1)
    else if (info.offset.x > 60) go(-1)
  }

  return (
    <section ref={ref} className="relative overflow-hidden py-24 md:py-36" aria-labelledby="reviews-title" id="reviews">
      <div className="container-luxe">
        <SectionHeading id="reviews-title" eyebrow="Impressions" title="Words from our clients" align="center" />
        <p className="mx-auto mt-5 w-fit border border-gold/30 px-3 py-1.5 text-center text-[0.7rem] tracking-wide text-stone" data-reveal>
          Sample reviews — demonstration content, to be replaced with verified customer reviews.
        </p>

        <div
          className="relative mx-auto mt-14 max-w-4xl"
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer reviews"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          data-reveal
        >
          <Quote size={48} strokeWidth={0.8} className="mx-auto text-gold/60" aria-hidden="true" />
          <div className="relative mt-6 min-h-[300px] sm:min-h-[260px]">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.figure
                key={review.id}
                custom={dir}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${n}`}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE_LUXE } }}
                exit={{ opacity: 0, x: dir * -40, transition: { duration: 0.3 } }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={onDragEnd}
                className="cursor-grab text-center active:cursor-grabbing"
                data-testid="review-slide"
              >
                <StarRating value={review.rating} size={16} className="justify-center" />
                <p className="mt-5 font-serif text-2xl text-gold-light">{review.title}</p>
                <blockquote className="mx-auto mt-5 max-w-2xl font-serif text-[clamp(1.35rem,2.6vw,2rem)] leading-snug font-light text-ivory">
                  “{review.body}”
                </blockquote>
                <figcaption className="mt-8">
                  <span className="label text-ivory">{review.name}</span>
                  <span className="label text-stone"> · {review.location}</span>
                  {product && (
                    <span className="mt-2 block text-xs text-stone">
                      on <Link to={`/product/${product.slug}`} className="text-gold underline-offset-4 hover:underline">{product.name}</Link>
                    </span>
                  )}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <div className="mt-10 flex items-center justify-center gap-6">
            <button type="button" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center border border-line text-stone transition-colors hover:border-gold hover:text-gold-light" aria-label="Previous review">
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2" role="group" aria-label="Choose review">
              {SAMPLE_REVIEWS.map((r, i) => (
                <button key={r.id} type="button" onClick={() => setState([i, i > index ? 1 : -1])} aria-label={`Show review ${i + 1}`} aria-current={i === index ? 'true' : undefined} className="grid h-8 w-8 place-items-center">
                  <span className={cn('block h-px transition-all duration-500', i === index ? 'w-6 bg-gold' : 'w-3 bg-stone/50')} />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => go(1)} className="grid h-12 w-12 place-items-center border border-line text-stone transition-colors hover:border-gold hover:text-gold-light" aria-label="Next review" data-testid="review-next">
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
