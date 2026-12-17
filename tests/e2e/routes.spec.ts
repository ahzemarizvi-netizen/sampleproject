import { test, expect } from '@playwright/test'
import { open, trackConsole } from './helpers'

const ROUTES: [string, RegExp][] = [
  ['/', /NOIRÉ — The Art of Leaving an Impression/],
  ['/collections', /The Collection \| NOIRÉ/],
  ['/product/noire-oud', /NOIRÉ OUD \| NOIRÉ/],
  ['/product/midnight-bloom', /MIDNIGHT BLOOM \| NOIRÉ/],
  ['/about', /Our Story \| NOIRÉ/],
  ['/discover', /Discover \| NOIRÉ/],
  ['/contact', /Contact \| NOIRÉ/],
  ['/cart', /Your Bag \| NOIRÉ/],
  ['/checkout', /Checkout \| NOIRÉ/],
  ['/account', /Account & Wishlist \| NOIRÉ/],
  ['/shipping-returns', /Shipping & Returns \| NOIRÉ/],
  ['/privacy', /Privacy Policy \| NOIRÉ/],
  ['/terms', /Terms & Conditions \| NOIRÉ/],
  ['/does-not-exist', /Page not found \| NOIRÉ/],
]

for (const [path, title] of ROUTES) {
  test(`route ${path} renders with a unique title, one h1 and no console errors`, async ({ page }) => {
    const errors = trackConsole(page)
    await open(page, path)
    await expect(page).toHaveTitle(title)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('meta[name="description"]').first()).toHaveAttribute('content', /.{30,}/)
    await page.waitForTimeout(300)
    expect(errors).toEqual([])
  })
}

test('all product and story images load', async ({ page }) => {
  const failed: string[] = []
  page.on('response', (r) => { if (r.url().includes('/images/') && r.status() >= 400) failed.push(r.url()) })
  await open(page, '/collections')
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
  })
  const broken = await page.locator('img').evaluateAll((imgs) => (imgs as HTMLImageElement[]).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src))
  expect(broken).toEqual([])
  expect(failed).toEqual([])
})

test('sitemap.xml and robots.txt are served', async ({ request }) => {
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBeTruthy()
  expect(await sitemap.text()).toContain('/product/noire-oud')
  const robots = await request.get('/robots.txt')
  expect(await robots.text()).toContain('Sitemap:')
})
