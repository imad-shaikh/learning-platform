import { expect, test } from '@playwright/test'

const representativeRoutes = ['./', './learn/', './learn/020/', './learn/binary-search-trees/', './playground/', './playground/caching/', './playground/binary-search-trees/', './practice/', './practice/caching/', './practice/binary-search-trees/']

test('representative pages expose usable landmarks and names', async ({ page }) => {
  for (const route of representativeRoutes) {
    await page.goto(route)
    await expect(page.locator('main'), route).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()

    const unlabeledControls = await page.locator('a,button,input,select,textarea,[role="button"]').evaluateAll((elements) => elements
      .filter((element) => {
        const text = element.textContent?.trim() ?? ''
        const labelText = element.closest('label')?.textContent?.trim() ?? ''
        return !(element.getAttribute('aria-label')?.trim() || element.getAttribute('title')?.trim() || text || labelText || element.getAttribute('placeholder')?.trim())
      })
      .map((element) => element.outerHTML.slice(0, 160)))
    expect(unlabeledControls, route).toEqual([])

    const imagesWithoutAlt = await page.locator('img').evaluateAll((images) => images
      .filter((image) => !image.getAttribute('alt')?.trim())
      .map((image) => image.outerHTML.slice(0, 160)))
    expect(imagesWithoutAlt, route).toEqual([])
  }
})
