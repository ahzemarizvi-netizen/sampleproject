import { test, expect, type Locator } from '@playwright/test'
import { open, trackConsole } from './helpers'

/** True when a canvas screenshot has real variation (i.e. something rendered). */
async function hasRenderedContent(target: Locator) {
  const png = await target.screenshot()
  // Count distinct bytes in a sample of the PNG body as a cheap "not a flat colour" check.
  const sample = png.subarray(200, Math.min(png.length, 40_000))
  return new Set(sample).size > 120
}

test('responsive: no horizontal overflow on key pages', async ({ page }) => {
  for (const path of ['/', '/collections', '/product/noire-oud', '/checkout', '/about']) {
    await open(page, path)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, `${path} overflows horizontally`).toBeLessThanOrEqual(1)
  }
})

test('3D hero renders a WebGL canvas and responds to drag', async ({ page }) => {
  const errors = trackConsole(page)
  await open(page, '/', { threeD: 'high' })
  const stage = page.getByTestId('hero-stage')
  const canvas = stage.locator('canvas')
  await expect(canvas).toBeVisible()
  expect(await hasRenderedContent(canvas)).toBe(true)
  const before = await canvas.screenshot()
  const box = (await stage.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.45)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.45, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(800)
  const after = await canvas.screenshot()
  expect(Buffer.compare(before, after)).not.toBe(0)
  expect(errors).toEqual([])
})

test('static fallback is used when 3D is disabled', async ({ page }) => {
  await open(page, '/', { threeD: 'off' })
  await expect(page.getByTestId('hero-static')).toBeVisible()
  await expect(page.getByTestId('hero-stage').locator('canvas')).toHaveCount(0)
})

test('product 3D viewer lazy-loads and zoom controls work', async ({ page }) => {
  await open(page, '/product/midnight-bloom', { threeD: 'high' })
  const viewer = page.getByRole('region', { name: /Interactive 3D view of MIDNIGHT BLOOM/ })
  const canvas = viewer.locator('canvas')
  await expect(canvas).toBeVisible()
  await page.waitForTimeout(1500)
  const before = await canvas.screenshot()
  await viewer.getByRole('button', { name: 'Pause rotation' }).click()
  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await viewer.getByRole('button', { name: 'Zoom in' }).click()
  await page.waitForTimeout(1200)
  const after = await canvas.screenshot()
  expect(Buffer.compare(before, after)).not.toBe(0)
  await viewer.getByRole('button', { name: 'Reset view' }).click()
})
