import { Seo } from '@/components/common/Seo'
import { PageHeader } from '@/components/common/PageHeader'
import { INFO_PAGES, type InfoPageContent } from '@/data/legal'

export default function InfoPage({ slug }: { slug: InfoPageContent['slug'] }) {
  const page = INFO_PAGES[slug]
  return (
    <>
      <Seo title={page.title} description={page.description} />
      <PageHeader eyebrow={`Updated ${page.updated}`} title={page.title} crumbs={[{ label: 'Home', to: '/' }, { label: page.title }]} />
      <article className="container-luxe max-w-3xl py-16 md:py-24">
        {page.sections.map((s) => (
          <section key={s.heading} className="border-b border-line py-10 first:pt-0">
            <h2 className="font-serif text-3xl">{s.heading}</h2>
            {s.body.map((p, i) => <p key={i} className="mt-4 text-stone">{p}</p>)}
          </section>
        ))}
      </article>
    </>
  )
}
