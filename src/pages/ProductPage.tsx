import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Truck, Gift, RotateCcw } from 'lucide-react'
import { PRODUCTS, getProductBySlug, productImage } from '@/data/products'
import { FAMILY_LABEL } from '@/data/families'
import { SAMPLE_REVIEWS } from '@/data/reviews'
import { SITE } from '@/data/site'
import { Seo } from '@/components/common/Seo'
import { Breadcrumbs } from '@/components/common/Breadcrumbs'
import { SizeSelector } from '@/components/common/SizeSelector'
import { QuantityStepper } from '@/components/common/QuantityStepper'
import { StarRating } from '@/components/common/StarRating'
import { Button } from '@/components/common/Button'
import { ProductViewer } from '@/components/products/ProductViewer'
import { NotesPyramid } from '@/components/products/NotesPyramid'
import { WishlistButton } from '@/components/products/WishlistButton'
import { ProductCard } from '@/components/products/ProductCard'
import { useAddToCart } from '@/hooks/useAddToCart'
import { useReveal } from '@/animations/useReveal'
import { formatPrice } from '@/utils/money'
import NotFoundPage from './NotFoundPage'

export default function ProductPage() {
  const { slug } = useParams()
  const product = getProductBySlug(slug)
  const [ml, setMl] = useState(0)
  const [qty, setQty] = useState(1)
  const addToCart = useAddToCart()
  const ref = useReveal<HTMLDivElement>()

  useEffect(() => {
    if (product) {
      setMl(product.sizes[product.sizes.length - 1].ml)
      setQty(1)
    }
  }, [product])

  if (!product) return <NotFoundPage />
  const size = product.sizes.find((s) => s.ml === ml) ?? product.sizes[product.sizes.length - 1]
  const related = PRODUCTS.filter((p) => p.id !== product.id && p.families.some((f) => product.families.includes(f))).slice(0, 4)
  const review = SAMPLE_REVIEWS.find((r) => r.productId === product.id)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: `${SITE.url}${productImage(product, 'front', 1200)}`,
    brand: { '@type': 'Brand', name: 'NOIRÉ' },
    offers: product.sizes.map((s) => ({ '@type': 'Offer', priceCurrency: 'USD', price: (s.priceCents / 100).toFixed(2), name: `${s.ml} ml`, availability: 'https://schema.org/InStock' })),
  }

  return (
    <div ref={ref}>
      <Seo title={product.name} description={`${product.name} — ${product.tagline} ${product.concentration} by NOIRÉ, from ${formatPrice(product.sizes[0].priceCents)}.`} image={productImage(product, 'front', 1200)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="container-luxe pt-28 pb-20 md:pt-36" aria-labelledby="product-title">
        <div className="mb-8" data-reveal>
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Collections', to: '/collections' }, { label: product.name }]} />
        </div>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:col-span-7 lg:self-start">
            <ProductViewer product={product} />
          </div>

          <div className="lg:col-span-5">
            <p className="eyebrow" data-reveal>{product.concentration}</p>
            <h1 id="product-title" className="mt-4 font-serif text-[clamp(2.6rem,5vw,4.5rem)] leading-none" data-reveal>{product.name}</h1>
            <p className="mt-4 font-serif text-xl text-ivory/80 italic" data-reveal>{product.tagline}</p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-stone" data-reveal>
              <StarRating value={product.rating} />
              <span>{product.rating.toFixed(1)} · sample rating</span>
              <span aria-hidden="true">·</span>
              <span>{product.families.map((f) => FAMILY_LABEL[f]).join(', ')}</span>
            </div>
            <p className="mt-8 font-serif text-4xl text-gold tabular-nums" data-reveal aria-live="polite" data-testid="pdp-price">{formatPrice(size.priceCents * qty)}</p>
            <p className="mt-6 text-stone" data-reveal>{product.description}</p>

            <div className="mt-8 space-y-7" data-reveal>
              <SizeSelector sizes={product.sizes} value={size.ml} onChange={setMl} name="pdp-size" />
              <div className="flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <Button size="lg" className="min-w-56 flex-1" onClick={() => addToCart(product.id, size.ml, qty, { openDrawer: true })} data-testid="pdp-add">
                  Add to bag
                </Button>
              </div>
              <WishlistButton product={product} withLabel />
            </div>

            <ul className="mt-10 grid gap-4 border-y border-line py-6 text-sm text-stone" data-reveal>
              <li className="flex items-center gap-3"><Truck size={16} className="text-gold" aria-hidden="true" /> Complimentary delivery on orders over $250</li>
              <li className="flex items-center gap-3"><Gift size={16} className="text-gold" aria-hidden="true" /> Signature black box with gold-foiled seal</li>
              <li className="flex items-center gap-3"><RotateCcw size={16} className="text-gold" aria-hidden="true" /> 30-day returns on unopened fragrances</li>
            </ul>

            <div className="mt-10" data-reveal>
              <h2 className="label mb-4 text-gold">The composition</h2>
              <NotesPyramid notes={product.notes} />
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-px border border-line bg-line text-center" data-reveal>
              {[
                ['Intensity', '●'.repeat(product.intensity) + '○'.repeat(5 - product.intensity)],
                ['Longevity', product.longevity],
                ['Sillage', product.sillage],
              ].map(([k, v]) => (
                <div key={k} className="bg-noir px-2 py-5">
                  <dt className="label text-[0.6rem] text-stone">{k}</dt>
                  <dd className="mt-2 font-serif text-lg text-ivory" aria-label={k === 'Intensity' ? `${product.intensity} of 5` : undefined}>{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-10" data-reveal>
              <h2 className="label mb-4 text-gold">The story</h2>
              <p className="font-serif text-xl leading-relaxed text-ivory/90 italic">{product.story}</p>
            </div>

            {review && (
              <figure className="mt-10 border-l border-gold/50 pl-6" data-reveal>
                <StarRating value={review.rating} />
                <blockquote className="mt-3 text-stone">“{review.body}”</blockquote>
                <figcaption className="label mt-3 text-ivory">{review.name} <span className="text-stone">· sample review</span></figcaption>
              </figure>
            )}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line py-20 md:py-28" aria-labelledby="related-title">
          <div className="container-luxe">
            <div className="mb-12 flex items-end justify-between gap-6">
              <h2 id="related-title" className="heading-lg">You may also love</h2>
              <Link to="/collections" className="label text-gold hover:text-gold-light">View all</Link>
            </div>
            <div className="grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} showSizes={false} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
