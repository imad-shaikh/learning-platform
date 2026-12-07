import { expect, test } from '@playwright/test'

test('core product navigation is available', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle('Stackwise — Engineering, made learnable.')
  await expect(page.getByRole('heading', { name: 'Understand how technology actually works.' })).toBeVisible()
  await expect(page.getByText('Load balancing module live')).toBeVisible()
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

test('load balancing routes remain usable on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/playground')
  await expect(page.getByRole('heading', { name: 'A request finds a healthy path.' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Step 100 ms' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.goto('/practice')
  await expect(page.getByRole('heading', { name: 'What is the primary responsibility of a load balancer?' })).toBeVisible()
})
