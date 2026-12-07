import { articleIds } from '../content/manifest'
import { expect, test } from '@playwright/test'

test('core product navigation is available', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle('Stackwise — Learn computer science by doing.')
  await expect(page.getByRole('heading', { name: 'Understand how technology actually works.' })).toBeVisible()
  await expect(page.getByText('Try a cache request')).toBeVisible()
  await page.getByRole('button', { name: 'user:42' }).click()
  await page.getByRole('button', { name: 'user:42' }).click()
  await expect(page.getByText('Cache hit')).toBeVisible()
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(page.getByRole('link', { name: /Full cache simulation/ })).toBeVisible()
  await expect(page.getByText('Learn the model. Test the tradeoff.')).toHaveCount(0)
  await expect(page.getByText(/© 2026 Stackwise/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Learn', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Playground', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Practice', exact: true })).toBeVisible()

  const themeToggle = page.getByRole('button', { name: 'Toggle color theme' })
  const beforeTheme = await page.locator('html').getAttribute('class')
  await themeToggle.click()
  await expect(page.locator('html')).not.toHaveAttribute('class', beforeTheme ?? '')

  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await expect(page).toHaveURL(/\/learn\/$/)
  await expect(page.getByRole('heading', { name: 'The latest thinking.' })).toBeVisible()

  await page.getByRole('link', { name: 'Playground', exact: true }).click()
  await expect(page).toHaveURL(/\/playground\/$/)
  await expect(page.getByRole('heading', { name: 'A request finds a healthy path.' })).toBeVisible()
  await page.getByLabel('Routing strategy').selectOption('least-connections')
  await page.getByRole('button', { name: 'Step 100 ms' }).click()
  await expect(page.getByText('0.1s')).toBeVisible()

  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/$/)
  await expect(page.getByRole('heading', { name: 'What is the primary responsibility of a load balancer?' })).toBeVisible()
  await page.getByRole('button', { name: /Distribute requests across available/ }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Correct.' })).toContainText('Correct.')
  await page.reload()
  await expect(page.getByText('1 of 7 questions answered locally.')).toBeVisible()
})

test('the load-balancing learning journey connects topic, lesson, experiment, and practice', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: /^Systems/ }).click()
  await expect(page).toHaveURL(/\/learn\/topic\/systems\/$/)
  await expect(page.getByRole('heading', { name: 'Systems', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Load Balancers and Horizontal Scaling' }).click()
  await expect(page).toHaveURL(/\/learn\/020\/$/)
  await expect(page.getByRole('heading', { name: 'Load Balancers and Horizontal Scaling' })).toBeVisible()
  await page.getByRole('link', { name: 'Open the simulation' }).first().click()
  await expect(page).toHaveURL(/\/playground\/$/)
  await expect(page.getByRole('link', { name: 'Read the lesson' })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/learn\/020\/$/)
  await page.getByRole('link', { name: 'Review the questions' }).first().click()
  await expect(page).toHaveURL(/\/practice\/$/)
  await expect(page.getByRole('link', { name: 'Open simulation' })).toBeVisible()
})

test('the caching learning journey connects article, simulator, and practice', async ({ page }) => {
  await page.goto('./learn/019/')
  await expect(page.getByRole('heading', { name: 'Caching in System Design: When and Why It Helps' })).toBeVisible()
  await page.getByRole('link', { name: 'Open the cache simulator' }).click()
  await expect(page).toHaveURL(/\/playground\/caching\/$/)
  await page.getByRole('button', { name: 'user:42' }).click()
  await page.getByRole('button', { name: 'user:42' }).click()
  await expect(page.getByRole('heading', { name: 'user:42 was a cache hit' })).toBeVisible()
  await page.getByRole('link', { name: 'Review questions' }).click()
  await expect(page).toHaveURL(/\/practice\/caching\/$/)
  await expect(page.getByRole('heading', { name: 'What happens on a cache hit?' })).toBeVisible()
})

test('load balancing routes remain usable on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./playground/')
  await expect(page.getByRole('heading', { name: 'A request finds a healthy path.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Step 100 ms' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.goto('./practice/')
  await expect(page.getByRole('heading', { name: 'What is the primary responsibility of a load balancer?' })).toBeVisible()
})


test('articles, images, themes and direct routes work at the deployment base path', async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['./', './learn/', './learn/010/', './learn/019/', './learn/020/', './playground/', './playground/caching/', './practice/', './practice/caching/']) {
      const response = await page.goto(route)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.locator('img').evaluateAll(async (images) => {
        await Promise.all(images.map((element) => { const image = element as HTMLImageElement; image.loading = 'eager'; return image.decode() }))
      })
      for (const image of await page.locator('img').all()) {
        expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      }
      await page.getByRole('button', { name: 'Toggle color theme' }).click()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  }
})


test('every preserved article renders with working images', async ({ page }) => {
  for (const id of articleIds) {
    const response = await page.goto(`./learn/${id}/`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('article h1')).toBeVisible()
    await expect(page.locator('.prose-content')).not.toBeEmpty()
    await page.locator('img').evaluateAll(async (images) => {
      await Promise.all(images.map((element) => (element as HTMLImageElement).decode()))
    })
  }
})
