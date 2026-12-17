import { useLocation } from 'react-router'
import { SITE } from '@/data/site'

/** React 19 hoists <title>/<meta>/<link> into <head>, giving every route unique metadata. */
export function Seo({ title, description, image = '/images/og-image.jpg', noindex = false }: { title: string; description: string; image?: string; noindex?: boolean }) {
  const { pathname } = useLocation()
  const fullTitle = title === SITE.name ? `${SITE.name} — ${SITE.tagline}` : `${title} | ${SITE.name}`
  const url = `${SITE.url}${pathname}`
  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={`${SITE.url}${image}`} />
      {noindex && <meta name="robots" content="noindex" />}
    </>
  )
}
