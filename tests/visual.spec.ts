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
    { name: 'binary-search-tree-visualizer', route: './playground/binary-search-trees/' },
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

  for (const theme of ['light', 'dark'] as const) {
    test(`playground navigator expanded and collapsed states · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('./playground/load-balancing/')
      await page.evaluate(() => localStorage.clear())
      await page.reload()
      await expect(page.getByRole('button', { name: 'Collapse visualizer navigator' })).toBeVisible()
      await expect(page).toHaveScreenshot(`playground-navigator-expanded-desktop-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })

      await page.getByRole('button', { name: 'Collapse visualizer navigator' }).click()
      await expect(page.getByRole('button', { name: 'Expand visualizer navigator' })).toBeVisible()
      await expect(page).toHaveScreenshot(`playground-navigator-collapsed-desktop-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })
    })

    test(`mobile visualizer navigator drawer · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('./playground/load-balancing/')
      await page.getByRole('button', { name: /Visualizer Load balancing/ }).click()
      await expect(page.getByRole('dialog', { name: 'Choose a visualizer' })).toBeVisible()
      await expect(page).toHaveScreenshot(`playground-navigator-drawer-mobile-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })
    })

    test(`mobile question-bank navigator drawer · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 })
      await page.emulateMedia({ colorScheme: theme })
      await page.goto('./practice/caching/')
      await page.getByRole('button', { name: /Question bank Caching/ }).click()
      await expect(page.getByRole('dialog', { name: 'Choose a question bank' })).toBeVisible()
      await expect(page).toHaveScreenshot(`practice-navigator-drawer-mobile-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })
    })
  }
})
