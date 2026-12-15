import { expect, type Page } from '@playwright/test'

export async function requestCacheItem(page: Page, key: string) {
  const workspace = page.getByRole('region', { name: 'Simulation workspace' })
  await workspace.getByRole('group', { name: 'Request an item' }).getByRole('button', { name: key, exact: true }).click()
  await workspace.getByRole('button', { name: /Pause/ }).click()
  const step = workspace.getByRole('button', { name: /Step/ })
  for (let i = 0; i < 7 && await step.isVisible(); i++) await step.click()
  await expect(step).toBeHidden()
}
