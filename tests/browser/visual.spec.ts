import { expect, test } from '@playwright/test'

test.describe('visual regression baselines', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Chromium owns the visual baselines; release projects cover browser behavior.')

  const fixtures = [
    { name: 'homepage', route: './' },
    { name: 'learn-library', route: './learn/' },
    { name: 'article', route: './learn/020/', reading: true },
    { name: 'avl-lesson', route: './learn/avl-trees/', reading: true },
    { name: 'formula-reference', route: './learn/topic/systems/formulas/', reading: true },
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
    for (const viewport of viewports) {
      for (const theme of fixture.reading ? themes : ['dark'] as const) {
        test(`${fixture.name} · ${viewport.name} · ${theme}`, async ({ page }) => {
          await page.setViewportSize({ width: viewport.width, height: viewport.height })
          await page.emulateMedia({ colorScheme: theme })
          await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
          await page.goto(fixture.route)
          if (fixture.name === 'homepage') {
            await expect(page.locator('[data-stack-mode]')).toHaveAttribute('data-stack-mode', 'sticky')
          }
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
          if (fixture.name === 'article' || fixture.name === 'avl-lesson' || fixture.name.endsWith('-visualizer') || fixture.name === 'quiz') {
            await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible()
          }
          await expect(page).toHaveScreenshot(`${fixture.name}-${viewport.name}-${theme}.png`, {
            fullPage: fixture.name !== 'homepage',
            animations: 'disabled',
            caret: 'hide',
            scale: 'css',
          })
        })
      }
    }
  }

  for (const { theme, viewport } of [
    { theme: 'dark', viewport: viewports[0] },
    { theme: 'dark', viewport: viewports[1] },
  ]) {
    test(`practice reference · ${viewport.name} · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
      await page.goto('./practice/caching/')
      await page.getByRole('button', { name: /^A / }).click()
      await page.getByRole('button', { name: 'Check answer' }).click()
      await page.getByText('Lesson reference', { exact: true }).click()
      await expect(page.getByRole('link', { name: 'Read this section in Learn' })).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      // A scrolled element capture can place the sticky header over the first quiz row.
      await page.evaluate(() => window.scrollTo(0, 0))
      await expect(page).toHaveScreenshot(`practice-reference-${viewport.name}-${theme}.png`, {
        fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css',
      })
    })
  }

  const theme = 'dark'
  for (const state of ['expanded', 'collapsed'] as const) {
    test(`playground navigator ${state} · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.emulateMedia({ colorScheme: theme })
      await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
      await page.goto('./playground/load-balancing/')
      const collapse = page.getByRole('button', { name: 'Collapse visualizer navigator' })
      await expect(collapse).toBeVisible()
      await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible()
      if (state === 'collapsed') {
        await collapse.click()
        await expect(page.getByRole('button', { name: 'Expand visualizer navigator' })).toBeVisible()
      }
      await page.evaluate(() => document.fonts.ready)
      await expect(page).toHaveScreenshot(`playground-navigator-${state}-desktop-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })
    })
  }

  test(`mobile visualizer navigator drawer · ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: theme })
    await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
    await page.goto('./playground/load-balancing/')
    await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible()
    await page.getByRole('button', { name: 'Switch visualizer' }).click()
    await expect(page.getByRole('dialog', { name: 'Choose a visualizer' })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveScreenshot(`playground-navigator-drawer-mobile-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })
  })

  test(`mobile question-bank navigator drawer · ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: theme })
    await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
    await page.goto('./practice/caching/')
    await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible()
    await page.getByRole('button', { name: /Question bank Caching/ }).click()
    await expect(page.getByRole('dialog', { name: 'Choose a question bank' })).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveScreenshot(`practice-navigator-drawer-mobile-${theme}.png`, { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css' })
  })
})
