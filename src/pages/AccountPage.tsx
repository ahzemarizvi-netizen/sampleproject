import { Heart } from 'lucide-react'
import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { DemoNotice } from '@/components/common/DemoNotice'
import { ButtonLink } from '@/components/common/Button'
import { ProductCard } from '@/components/products/ProductCard'
import { useWishlist } from '@/store/wishlist'
import { getProductById } from '@/data/products'

export default function AccountPage() {
  const ids = useWishlist((s) => s.ids)
  const products = ids.map(getProductById).filter((p) => p !== undefined)
  return (
    <>
      <Seo title="Account & Wishlist" description="Your saved NOIRÉ fragrances." noindex />
      <PageHeader eyebrow="Account" title="Your wishlist" crumbs={[{ label: 'Home', to: '/' }, { label: 'Account' }]}>
        <DemoNotice className="mt-8 max-w-2xl" >Sign-in is not available in this demo — there is no account backend. Your wishlist is saved privately in this browser only.</DemoNotice>
      </PageHeader>
      <section className="container-luxe py-16 md:py-20" aria-label="Saved fragrances">
        {products.length === 0 ? (
          <div className="flex flex-col items-center py-12 text-center" data-testid="wishlist-empty">
            <Heart size={36} strokeWidth={1} className="text-gold" aria-hidden="true" />
            <h2 className="mt-6 font-serif text-3xl">No saved fragrances yet</h2>
            <p className="mt-3 text-stone">Tap the heart on any fragrance to save it here.</p>
            <ButtonLink to="/collections" variant="outline" className="mt-8">Browse the collection</ButtonLink>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-4" data-testid="wishlist-grid">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} headingLevel="h2" />)}
          </div>
        )}
      </section>
    </>
  )
}
