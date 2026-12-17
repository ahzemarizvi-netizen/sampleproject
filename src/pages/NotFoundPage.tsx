import { Seo } from '@/components/common/Seo'
import { ButtonLink } from '@/components/common/Button'

export default function NotFoundPage() {
  return (
    <section className="container-luxe flex min-h-[80vh] flex-col items-center justify-center py-40 text-center">
      <Seo title="Page not found" description="This page has drifted away like a fading accord." noindex />
      <p className="eyebrow">Error 404</p>
      <h1 className="heading-xl mt-6">This trail has faded.</h1>
      <p className="mt-6 max-w-md text-stone">The page you are looking for does not exist or has moved. Let us guide you back.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">Return home</ButtonLink>
        <ButtonLink to="/collections" variant="outline">Explore the collection</ButtonLink>
      </div>
    </section>
  )
}
