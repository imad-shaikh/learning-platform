import { expect, test } from '@playwright/test'

test.describe('visual regression baselines', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium owns the visual baselines; release projects cover browser behavior.')

  const fixtures = [
    { name: 'homepage', route: './' },
    { name: 'learn-library', route: './learn/' },
    { name: 'article', route: './learn/020/' },
    { name: 'playground-library', route: './playground/' },
    { name: 'load-balancing-visualizer', route: './playground/load-balancing/' },
    { name: 'caching-visualizer', route: './playground/caching/' },
    { name: 'practice-library', route: './practice/' },
    { name: 'quiz', route: './practice/caching/' },
  ]

  const viewports = [
    { name: 'desktop', width: 1280, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ]

  const themes = ['light', 'dark'] as const

  for (const fixture of fixtures) {
    test(`${fixture.name} remains stable across representative views`, async ({ page }) => {
      for (const viewport of viewports) {
        await page.setViewportSize({ width: viewport.width, height: viewport.height })
        for (const theme of themes) {
          await page.emulateMedia({ colorScheme: theme })
          await page.goto(fixture.route)
          await page.evaluate(() => document.fonts.ready)
          await page.waitForLoadState('networkidle')
          await page.locator('img').evaluateAll((images) => {
            images.forEach((image) => {
              const img = image as HTMLImageElement
              img.loading = 'eager'
              img.scrollIntoView({ block: 'center' })
            })
          })
          await page.locator('img').evaluateAll((images) => Promise.all(images.map((image) => {
            const img = image as HTMLImageElement
            return img.complete ? Promise.resolve() : new Promise<void>((resolve) => {
              const done = () => resolve()
              img.addEventListener('load', done, { once: true })
              img.addEventListener('error', done, { once: true })
            })
          })))
          await page.evaluate(() => window.scrollTo(0, 0))
          await expect(page.locator('h1')).toBeVisible()
          await expect(page).toHaveScreenshot(`${fixture.name}-${viewport.name}-${theme}.png`, {
            fullPage: true,
            animations: 'disabled',
            caret: 'hide',
            scale: 'css',
          })
        }
      }
    })
  }
})
