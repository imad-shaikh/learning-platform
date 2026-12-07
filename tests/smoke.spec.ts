import { expect, test } from '@playwright/test'

test('core product navigation is available', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Learn the system/ })).toBeVisible()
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

  await page.getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/$/)
  await expect(page.getByRole('heading', { name: 'What problem does a load balancer solve?' })).toBeVisible()
})
