import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

const ROUTES = ['/', '/collections', '/discover', '/about', '/contact', '/cart', '/shipping-returns', '/privacy', '/terms']
const PRODUCT_SLUGS = [
  'noire-oud', 'golden-elixir', 'velvet-noir', 'midnight-bloom',
  'ambre-soleil', 'cedre-blanc', 'safran-rouge', 'neroli-azur',
]

/** Emits sitemap.xml and robots.txt at build time, using SITE_URL for absolute URLs. */
function seoFiles(siteUrl: string): Plugin {
  const base = siteUrl.replace(/\/$/, '')
  return {
    name: 'noire-seo-files',
    apply: 'build',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10)
      const urls = [...ROUTES, ...PRODUCT_SLUGS.map((s) => `/product/${s}`)]
      const body = urls
        .map((u) => `  <url><loc>${base}${u}</loc><lastmod>${today}</lastmod><priority>${u === '/' ? '1.0' : u.startsWith('/product') ? '0.8' : '0.6'}</priority></url>`)
        .join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /checkout\nDisallow: /cart\nDisallow: /account\n\nSitemap: ${base}/sitemap.xml\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = env.SITE_URL || 'https://www.example.com'
  return {
    plugins: [react(), tailwindcss(), seoFiles(siteUrl)],
    define: { __SITE_URL__: JSON.stringify(siteUrl.replace(/\/$/, '')) },
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    build: {
      target: 'es2022',
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules')) {
              if (/[\\/](three|three-stdlib|@react-three|troika|camera-controls|maath|meshline|stats-gl|@monogrid)[\\/]/.test(id)) return 'three-vendor'
              if (/[\\/](gsap)[\\/]/.test(id)) return 'gsap'
              if (/[\\/](framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'motion'
              if (/[\\/](react|react-dom|react-router|scheduler|zustand)[\\/]/.test(id)) return 'react-vendor'
            }
          },
        },
      },
    },
  }
})
