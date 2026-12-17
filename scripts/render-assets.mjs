/**
 * Renders original product + editorial imagery from the procedural 3D bottles.
 * Usage: start `npm run dev` then `npm run render:assets` (or pass a base URL as argv[2]).
 * Output: public/images/products/<slug>-<front|angle>-<600|1200>.webp, public/images/story/*.webp, og-image.jpg
 */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const base = process.argv[2] ?? 'http://localhost:5173'
const only = process.argv[3]
const slugs = ['noire-oud', 'golden-elixir', 'velvet-noir', 'midnight-bloom', 'ambre-soleil', 'cedre-blanc', 'safran-rouge', 'neroli-azur']

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1600, height: 1600 } })
page.on('console', (m) => m.type() === 'error' && console.error('[page]', m.text()))
page.on('pageerror', (e) => console.error('[pageerror]', e.message))

async function shoot(query, outputs) {
  await page.goto(`${base}/render.html?${query}`)
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 })
  for (const o of outputs) {
    const data = await page.evaluate(([t, q, w]) => window.__capture(t, q, w), [o.type ?? 'image/webp', o.quality ?? 0.86, o.width])
    const buf = Buffer.from(data.split(',')[1], 'base64')
    const file = path.join(root, 'public', o.file)
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, buf)
    console.log(`✓ ${o.file} (${(buf.length / 1024).toFixed(0)} KB)`)
  }
}

for (const slug of slugs) {
  if (only && only !== slug && only !== 'products') continue
  for (const [variant, angle] of [['front', -0.24], ['angle', -0.78]]) {
    await shoot(`scene=product&id=${slug}&angle=${angle}`, [
      { file: `images/products/${slug}-${variant}-1200.webp`, width: 1200 },
      { file: `images/products/${slug}-${variant}-600.webp`, width: 600 },
    ])
  }
}
if (!only || only === 'story') {
  await shoot('scene=group&w=1800&h=1200', [
    { file: 'images/story/atelier-1600.webp', width: 1600 },
    { file: 'images/story/atelier-800.webp', width: 800 },
    { file: 'images/og-image.jpg', width: 1200, type: 'image/jpeg', quality: 0.85 },
  ])
  await shoot('scene=macro&w=1200&h=1500', [
    { file: 'images/story/elixir-1200.webp', width: 1200 },
    { file: 'images/story/elixir-600.webp', width: 600 },
  ])
  await shoot('scene=smoke&w=1200&h=1500', [
    { file: 'images/story/oud-1200.webp', width: 1200 },
    { file: 'images/story/oud-600.webp', width: 600 },
  ])
  await shoot('scene=product&id=noire-oud&w=360&h=360&z=6.6', [{ file: 'apple-touch-icon.png', width: 180, type: 'image/png' }])
}
await browser.close()
