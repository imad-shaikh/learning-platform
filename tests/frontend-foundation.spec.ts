import { expect, test } from '@playwright/test'

const preferences = [
  { name: 'dark default', saved: '', legacy: '', theme: 'dark' },
  { name: 'legacy preference', saved: 'invalid', legacy: 'light', theme: 'light' },
  { name: 'current preference takes precedence', saved: 'light', legacy: 'dark', theme: 'light' },
] as const

for (const { name, saved, legacy, theme } of preferences) {
  test(`theme applies before hydration · ${name}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme === 'dark' ? 'light' : 'dark' })
    await page.addInitScript(({ saved, legacy }) => {
      if (saved) localStorage.setItem('stackwise-theme', saved)
      if (legacy) localStorage.setItem('signal-forge-theme', legacy)
    }, { saved, legacy })
    await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, (route) => route.abort())

    for (const path of ['./learn/', './']) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      await expect(page.locator('body')).toHaveCSS('background-color', theme === 'dark' ? 'rgb(19, 21, 23)' : 'rgb(246, 243, 237)')
      await expect(page.getByRole('button', { name: 'Toggle color theme' }).locator(`[data-theme-icon="${theme}"]`)).toBeVisible()
    }
  })
}

test('shared header keeps the theme and identifies the current section', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto('./')
  const nav = page.getByRole('navigation', { name: 'Primary navigation' })
  const toggle = page.getByRole('button', { name: 'Toggle color theme' })
  await expect(nav.locator('[aria-current]')).toHaveCount(0)
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await nav.getByRole('link', { name: 'Learn' }).click()
  await expect(nav.getByRole('link', { name: 'Learn' })).toHaveAttribute('aria-current', 'page')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.goto('./playground/caching/')
  await expect(nav.getByRole('link', { name: 'Playground' })).toHaveAttribute('aria-current', 'location')
  await expect(page.getByRole('link', { name: 'stkwise home' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await toggle.click()
  await page.goto('./practice/')
  await expect(nav.getByRole('link', { name: 'Practice' })).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('a curriculum row has one native link that works from its description and keyboard', async ({ page }) => {
  await page.goto('./learn/')
  const lesson = { name: 'Caching in System Design: When and Why It Helps', exact: true }
  const card = page.locator('article.lesson-row').filter({ has: page.getByRole('link', lesson) })
  const link = card.getByRole('link', lesson)
  await expect(card.getByRole('link')).toHaveCount(1)
  const href = await link.getAttribute('href')
  expect(href).toMatch(/\/learn\/\d+\/$/)
  await card.locator('p').click()
  await expect(page).toHaveURL(new URL(href!, page.url()).href)
  await page.goBack()
  await page.keyboard.press('Tab')
  await link.focus()
  await expect(link).toBeFocused()
  await expect(link).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(new URL(href!, page.url()).href)
})
