import { test, expect } from '@playwright/test'
import { open } from './helpers'

test('collection filters by family and updates the count', async ({ page }) => {
  await open(page, '/collections')
  await expect(page.getByTestId('result-count')).toHaveText('8 fragrances')
  await page.getByTestId('filter-citrus').click()
  await expect(page.getByTestId('result-count')).toHaveText('1 fragrance')
  await expect(page.getByTestId('collection-grid').getByRole('heading', { level: 2 })).toHaveText(["NÉROLI D'AZUR"])
  await page.getByTestId('filter-woody').click()
  await expect(page.getByTestId('result-count')).toHaveText('5 fragrances')
  await expect(page).toHaveURL(/family=citrus%2Cwoody|family=citrus,woody/)
})

test('collection sorting by price works in both directions', async ({ page }) => {
  await open(page, '/collections')
  await page.getByTestId('sort-select').selectOption('price-asc')
  const names = page.getByTestId('collection-grid').getByRole('heading', { level: 2 })
  await expect(names.first()).toHaveText("NÉROLI D'AZUR")
  await page.getByTestId('sort-select').selectOption('price-desc')
  await expect(names.first()).toHaveText('NOIRÉ OUD')
})

test('collection search matches notes, accent-insensitively', async ({ page }) => {
  await open(page, '/collections')
  await page.getByTestId('collection-search').fill('jasmine')
  await expect(page.getByTestId('result-count')).toHaveText('1 fragrance')
  await expect(page.getByTestId('collection-grid')).toContainText('MIDNIGHT BLOOM')
  await page.getByTestId('collection-search').fill('cedre')
  await expect(page.getByTestId('collection-grid')).toContainText('CÈDRE BLANC')
  await page.getByTestId('collection-search').fill('zzzz')
  await expect(page.getByTestId('no-results')).toBeVisible()
})

test('search overlay shows live results and navigates', async ({ page }) => {
  await open(page, '/')
  await page.getByRole('button', { name: 'Search fragrances' }).click()
  const input = page.getByRole('searchbox', { name: /search by name/i })
  await expect(input).toBeFocused()
  await input.fill('saffron')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('2 results')).toBeVisible()
  await input.press('Enter')
  await expect(page).toHaveURL(/\/collections\?q=saffron/)
  await expect(page.getByTestId('result-count')).toHaveText('2 fragrances')
})

test('"/" keyboard shortcut opens search and Escape closes it', async ({ page }) => {
  await open(page, '/about')
  await page.keyboard.press('/')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
})

test('fragrance finder shows matching products for selected families', async ({ page }) => {
  await open(page, '/discover')
  const results = page.getByTestId('finder-results')
  await page.getByTestId('family-citrus').click()
  await expect(page.getByTestId('family-citrus')).toHaveAttribute('aria-pressed', 'true')
  await expect(results).toContainText('1 fragrance matches')
  await expect(results).toContainText("NÉROLI D'AZUR")
  await page.getByTestId('family-spicy').click()
  await expect(results).toContainText('4 fragrances match')
  await results.getByRole('button', { name: 'Reset' }).click()
  await expect(results).toContainText('Select one or more families')
})

test('home best sellers filter + quick view + wishlist', async ({ page }) => {
  await open(page, '/')
  const section = page.locator('#bestsellers')
  await section.scrollIntoViewIfNeeded()
  await section.getByTestId('filter-floral').click()
  await expect(section.getByTestId('result-count')).toHaveText('3 fragrances')
  const card = section.getByTestId('product-card').first()
  await card.hover()
  await card.getByRole('button', { name: /quick view/i }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { level: 2 })).toBeVisible()
  await dialog.getByRole('button', { name: /save .* to wishlist/i }).click()
  await page.keyboard.press('Escape')
  await page.goto('/account?3d=off')
  await expect(page.getByTestId('wishlist-grid').getByTestId('product-card')).toHaveCount(1)
})

test('product detail: size + quantity drive the price', async ({ page }) => {
  await open(page, '/product/golden-elixir')
  await expect(page.getByTestId('pdp-price')).toHaveText('$320')
  await page.getByText('50 ml', { exact: true }).click()
  await expect(page.getByTestId('pdp-price')).toHaveText('$225')
  await page.getByRole('button', { name: 'Increase quantity' }).click()
  await page.getByRole('button', { name: 'Increase quantity' }).click()
  await expect(page.getByTestId('pdp-price')).toHaveText('$675')
})

test('reviews carousel is labelled as sample content and navigates', async ({ page }) => {
  await open(page, '/')
  const section = page.locator('#reviews')
  await section.scrollIntoViewIfNeeded()
  await expect(section).toContainText('Sample reviews — demonstration content')
  const first = await section.getByTestId('review-slide').textContent()
  await section.getByTestId('review-next').click()
  await expect(section.getByTestId('review-slide')).not.toHaveText(first ?? '')
})
