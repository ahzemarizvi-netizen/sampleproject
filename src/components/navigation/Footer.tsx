import { Link } from 'react-router'
import { SOCIAL_LINKS, SITE } from '@/data/site'
import { SIGNATURE_PRODUCTS } from '@/data/products'
import { NewsletterForm } from '@/components/forms/NewsletterForm'

const COLUMNS = [
  { title: 'Shop', links: [{ label: 'All fragrances', to: '/collections' }, ...SIGNATURE_PRODUCTS.map((p) => ({ label: p.name, to: `/product/${p.slug}` }))] },
  { title: 'Maison', links: [{ label: 'About NOIRÉ', to: '/about' }, { label: 'Fragrance finder', to: '/discover' }, { label: 'Account & wishlist', to: '/account' }] },
  { title: 'Client care', links: [{ label: 'Contact the concierge', to: '/contact' }, { label: 'Shipping & returns', to: '/shipping-returns' }, { label: 'Privacy policy', to: '/privacy' }, { label: 'Terms & conditions', to: '/terms' }] },
]

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-line bg-noir">
      <div className="container-luxe grid gap-14 pt-20 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link to="/" className="font-serif text-4xl tracking-[0.4em]" aria-label="NOIRÉ — home">NOIRÉ</Link>
          <p className="mt-6 max-w-sm text-sm text-stone">
            A maison de parfum devoted to the art of leaving an impression. Extraits composed with rare materials, presented in hand-finished glass and gold.
          </p>
          <div className="mt-10 max-w-sm">
            <p className="label mb-1 text-ivory">The NOIRÉ letter</p>
            <NewsletterForm compact />
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8 lg:pl-12">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2 className="label mb-6 text-gold">{col.title}</h2>
              <ul className="space-y-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link to={l.to} className="text-sm text-stone transition-colors hover:text-ivory">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="container-luxe">
        <div className="gold-rule opacity-40" aria-hidden="true" />
        <div className="flex flex-col gap-6 py-8 text-xs text-stone md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} NOIRÉ. A portfolio project designed &amp; developed by {SITE.studio}. Demo store — no real orders are processed.</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Social media">
            {SOCIAL_LINKS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noreferrer noopener" className="label transition-colors hover:text-gold-light">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p aria-hidden="true" className="pointer-events-none select-none text-center font-serif -mb-[3vw] text-[17vw] leading-[0.8] tracking-[0.12em] text-ivory/[0.03]">NOIRÉ</p>
    </footer>
  )
}
