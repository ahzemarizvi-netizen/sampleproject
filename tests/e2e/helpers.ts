import { expect, type Page } from '@playwright/test'

/** Console noise from the headless software renderer / R3F internals that is not an app error. */
const IGNORED = [/GPU stall due to ReadPixels/, /THREE\.Clock/, /WebGL/i, /Automatic fallback to software WebGL/]

export function trackConsole(page: Page) {
  const errors: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error' && !IGNORED.some((r) => r.test(m.text()))) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  return errors
}

/** Opens a route with 3D disabled (static tier) unless asked otherwise, and waits for the preloader to lift. */
export async function open(page: Page, path: string, { threeD = 'off' }: { threeD?: 'off' | 'low' | 'high' } = {}) {
  const sep = path.includes('?') ? '&' : '?'
  await page.goto(`${path}${sep}3d=${threeD}`)
  await expect(page.getByTestId('preloader')).toBeHidden({ timeout: 20_000 })
}

export const bagCount = (page: Page) => page.getByTestId('bag-count')
