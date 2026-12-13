import { expect, test } from '@playwright/test'

test('practice remains usable with blocked durable browser storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new Error('Storage blocked for test') },
    })
  })
  await page.goto('./practice/caching/')
  await page.getByRole('button', { name: 'Collapse practice navigator' }).click()
  await page.getByRole('button', { name: 'Expand practice navigator' }).click()
  await page.getByRole('button', { name: /^A / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByText('Browser storage is unavailable. Progress may be lost on refresh.')).toBeVisible()
  await page.getByRole('button', { name: 'Next question' }).click()
  await page.getByRole('button', { name: /^B / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByRole('img', { name: '2 of 6 questions attempted · 2 correct · 0 incorrect.' })).toBeVisible()
})
