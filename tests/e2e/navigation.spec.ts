import { test, expect } from '@playwright/test'
import { open } from './helpers'

test('primary navigation reaches every main page', async ({ page, isMobile }, info) => {
  await open(page, '/')
  const compact = isMobile || info.project.name === 'tablet'
  for (const [label, url] of [['Collections', /\/collections$/], ['Our Story', /\/about$/], ['Discover', /\/discover$/], ['Contact', /\/contact$/], ['Home', /\/$/]] as const) {
    if (compact) {
      await page.getByRole('button', { name: 'Open menu' }).click()
      await page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: new RegExp(`^${label}`) }).click()
      await expect(page.getByRole('dialog', { name: 'Menu' })).toBeHidden()
    } else {
      await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label }).click()
    }
    await expect(page).toHaveURL(url)
  }
})

test('header turns solid on scroll', async ({ page }) => {
  await open(page, '/')
  const header = page.locator('header').first()
  await expect(header).toHaveClass(/bg-transparent/)
  await page.mouse.wheel(0, 800)
  await expect(header).toHaveClass(/bg-noir\/85/)
})

test('skip link moves focus to main content', async ({ page }) => {
  await open(page, '/about')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await skip.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})

test('cart drawer traps focus and closes with Escape, restoring focus', async ({ page }) => {
  await open(page, '/')
  const bag = page.getByTestId('bag-button')
  await bag.focus()
  await bag.press('Enter')
  const drawer = page.getByTestId('cart-drawer')
  await expect(drawer).toBeVisible()
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(bag).toBeFocused()
})

test('family buttons and size radios are keyboard operable', async ({ page }) => {
  await open(page, '/discover')
  const woody = page.getByTestId('family-woody')
  await woody.focus()
  await page.keyboard.press('Space')
  await expect(woody).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/product/cedre-blanc?3d=off')
  const radio100 = page.getByRole('radio', { name: /100 ml/ })
  await radio100.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('radio', { name: /50 ml/ })).toBeChecked()
  await expect(page.getByTestId('pdp-price')).toHaveText('$175')
})
