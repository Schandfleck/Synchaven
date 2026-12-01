import type { Page } from '@playwright/test'
import { expect, openCalendar, test } from '../support/fixtures'

/** touch-action as the browser computed it for the first element matching `selector` */
const touchAction = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => getComputedStyle(el).touchAction)

/** Dispatches a WebKit pinch event (iOS) and tells whether the page cancelled it. */
const pinchCancelled = (page: Page) =>
  page.evaluate(() => {
    const e = new Event('gesturestart', { bubbles: true, cancelable: true })
    document.body.dispatchEvent(e)
    return e.defaultPrevented
  })

test.describe('zoom (issue #22)', () => {
  test('in a browser tab the page can still be zoomed', async ({ page }) => {
    await page.goto('/login')
    await expect(page.locator('.v-btn').first()).toBeVisible()
    await expect(page.locator('html')).not.toHaveClass(/standalone/)
    expect(await touchAction(page, '.v-btn')).toBe('auto')
    expect(await pinchCancelled(page)).toBe(false)
  })

  test.describe('installed app', () => {
    // As on iOS when opened from the home screen
    test.beforeEach(async ({ page }) => {
      await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'standalone', { get: () => true }))
    })

    test('pinch and double-tap zoom are off, scrolling stays possible', async ({ page }) => {
      await page.goto('/login')
      await expect(page.locator('.v-btn').first()).toBeVisible()
      await expect(page.locator('html')).toHaveClass(/standalone/)
      expect(await touchAction(page, 'body')).toBe('pan-x pan-y')
      expect(await touchAction(page, '.v-btn')).toBe('pan-x pan-y')
      expect(await pinchCancelled(page)).toBe(true)
    })

    test('elements with their own touch-action keep it', async ({ page, user: _ }) => {
      await openCalendar(page)
      // The swipeable calendar pages only allow vertical panning
      expect(await touchAction(page, '.page')).toBe('pan-y')
    })
  })
})
