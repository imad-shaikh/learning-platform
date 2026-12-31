import { expect, test } from '@playwright/test'

const readingKey = 'stackwise-reading-theme'
const lesson = './learn/019/'
const formulas = './learn/topic/systems/formulas/'

for (const { name, values, theme } of [
  { name: 'dark default', values: {}, theme: 'dark' },
  { name: 'oldest preference', values: { 'stackwise-theme': 'invalid', 'signal-forge-theme': 'light' }, theme: 'light' },
  { name: 'previous preference', values: { 'stackwise-theme': 'light' }, theme: 'light' },
  { name: 'reading preference takes precedence', values: { [readingKey]: 'dark', 'stackwise-theme': 'light' }, theme: 'dark' },
] as const) {
  test(`reading theme applies before hydration · ${name}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme === 'dark' ? 'light' : 'dark' })
    await page.addInitScript((seed) => {
      Object.entries(seed).forEach(([key, value]) => localStorage.setItem(key, value))
    }, values as Record<string, string>)
    await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, (route) => route.abort())

    for (const path of [lesson, formulas]) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
      await expect(page.locator('body')).toHaveCSS('background-color', theme === 'dark' ? 'rgb(19, 21, 23)' : 'rgb(246, 243, 237)')
      await expect(page.getByRole('button', { name: 'Toggle color theme' }).locator(`[data-theme-icon="${theme}"]`)).toBeVisible()
    }
  })
}

test('reading preference survives navigation, browser history and reload', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.goto(lesson)
  const root = page.locator('html')
  const nav = page.getByRole('navigation', { name: 'Primary navigation' })
  const toggle = page.getByRole('button', { name: 'Toggle color theme' })
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await toggle.press('Enter')
  await expect(root).toHaveCSS('color-scheme', 'light')
  await nav.getByRole('link', { name: 'Learn' }).click()
  await expect(nav.getByRole('link', { name: 'Learn' })).toHaveAttribute('aria-current', 'page')
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await expect(toggle).toHaveCount(0)
  await page.goBack()
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.reload()
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.goto(formulas)
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.getByRole('link', { name: /Open lesson/ }).first().click()
  await expect(page).toHaveURL(/\/learn\/019\/#formula-hit-rate$/)
  await expect(page.locator('[data-reading-surface]')).toBeVisible()
  await expect(root).toHaveCSS('color-scheme', 'light')
  await toggle.click()
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await page.goto(formulas)
  await expect(root).toHaveCSS('color-scheme', 'dark')
})

test('application routes stay dark with a saved light reading preference', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.addInitScript((key) => localStorage.setItem(key, 'light'), readingKey)
  for (const path of ['./', './learn/', './learn/topic/systems/', './playground/', './playground/caching/', './practice/', './practice/caching/']) {
    await page.goto(path)
    await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
    await expect(page.getByRole('button', { name: 'Toggle color theme' })).toHaveCount(0)
    expect(await page.evaluate((key) => localStorage.getItem(key), readingKey)).toBe('light')
  }
})

test('the exported site loads the Plex roles from local WOFF2 files', async ({ page }) => {
  const fonts = new Map<string, number>()
  page.on('response', (response) => {
    if (response.url().endsWith('.woff2')) fonts.set(response.url(), response.status())
  })
  await page.goto(lesson)
  await expect(page.locator('.brand-lockup')).toHaveCSS('font-family', /IBM Plex Sans/)
  await expect(page.locator('h1')).toHaveCSS('font-family', /IBM Plex Serif/)
  await expect(page.locator('.prose-content')).toHaveCSS('font-family', /IBM Plex Serif/)
  await expect(page.locator('.prose-content code').first()).toHaveCSS('font-family', /IBM Plex Mono/)
  const families = await page.evaluate(async () => {
    await document.fonts.ready
    return [...new Set([...document.fonts].filter(({ status }) => status === 'loaded').map(({ family }) => family.replace(/["']/g, '')))].sort()
  })
  expect(families).toEqual(['IBM Plex Mono', 'IBM Plex Sans', 'IBM Plex Serif'])
  expect(fonts.size).toBeGreaterThanOrEqual(3)
  for (const [url, status] of fonts) {
    expect(new URL(url).origin).toBe(new URL(page.url()).origin)
    expect(status).toBe(200)
  }
})

test('a curriculum row has one native link that works from its description and keyboard', async ({ page }) => {
  await page.goto('./learn/')
  const lesson = { name: 'Caching', exact: true }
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

test('navigation shares the favicon stack mark and split wordmark', async ({ page, request }) => {
  for (const path of ['./', './learn/', './playground/', './practice/', lesson, formulas]) {
    await page.goto(path)
    const home = page.getByRole('link', { name: 'stkwise home' })
    const accent = home.locator('.brand-wordmark-accent')
    await expect(home).toHaveText('stkwise')
    await expect(accent).toHaveText('wise')
    await expect(accent).toHaveCSS('color', 'rgb(255, 202, 99)')
    const mark = home.locator('svg use')
    await expect.poll(() => mark.evaluate((element: SVGUseElement) => element.getBBox().width)).toBe(32)
    const icon = await mark.getAttribute('href')
    const iconUrl = new URL(icon!, page.url())
    expect(iconUrl.origin).toBe(new URL(page.url()).origin)
    expect(iconUrl.hash).toBe('#stack-mark')
    const favicon = page.locator('link[rel="icon"]').first()
    expect(new URL((await favicon.getAttribute('href'))!, page.url()).pathname).toBe(iconUrl.pathname)
  }
  const icon = await request.get('./icon.svg')
  expect(icon.ok()).toBe(true)
  expect(await icon.text()).toContain('id="stack-mark"')

  await page.getByRole('button', { name: 'Toggle color theme' }).click()
  await expect(page.getByRole('link', { name: 'stkwise home' }).locator('.brand-wordmark-accent'))
    .toHaveCSS('color', 'rgb(129, 83, 0)')
})
