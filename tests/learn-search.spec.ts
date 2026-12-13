import { expect, test } from '@playwright/test'

test('lesson search waits for the initial URL before accepting edits', async ({ page }) => {
  const scripts = Promise.withResolvers<void>()
  await page.route(/\/_next\/static\/.*\.js(?:\?|$)/, async (route) => {
    await scripts.promise
    await route.continue()
  })

  const search = page.getByRole('searchbox', { name: 'Search lessons' })
  try {
    await page.goto('./learn/', { waitUntil: 'commit' })
    await expect(search).toBeVisible()
    await expect(search).not.toBeEditable()
  } finally {
    scripts.resolve()
  }

  await search.fill('caching')
  await expect(page).toHaveURL(/\/learn\/\?q=caching$/)
  await expect(search).toHaveValue('caching')
  await expect(page.getByRole('status')).toHaveText('1 shown')
  await expect(page.getByRole('region', { name: 'Search results' }).getByRole('link', {
    name: 'Caching in System Design: When and Why It Helps',
  })).toBeVisible()

  await page.reload()
  await expect(search).toHaveValue('caching')
  await expect(page.getByRole('status')).toHaveText('1 shown')
  await search.clear()
  await expect(page).toHaveURL(/\/learn\/$/)
  await expect(page.getByRole('region', { name: 'Search results' })).toHaveCount(0)
})
