import { expect, test } from '@playwright/test'

const route = './preview/lru-get/'

test('keeps the LRU get preview out of the approved export @publication', async ({ request }) => {
  expect((await request.get(route)).status()).toBe(404)
  expect(await (await request.get('./sitemap.xml')).text()).not.toContain('/preview/lru-get/')
})

test.describe('local LRU get preview', () => {
  test.skip(process.env.STKWISE_LRU_PREVIEW !== '1', 'Requires the opt-in local preview server.')
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('builds, removes, replaces and resets lines by keyboard at 390px', async ({ page, browserName }) => {
    const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
    await page.goto(route)
    const region = page.getByRole('region', { name: 'Complete get(key)' })
    const line3 = region.getByRole('button', { name: /^Line 3:/ })
    const line4 = region.getByRole('button', { name: /^Line 4:/ })
    const line5 = region.getByRole('button', { name: /^Line 5:/ })

    await line3.focus()
    await expect(line3).toBeFocused()
    await expect(line3).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(tab)
    await expect(line4).toBeFocused()
    await page.keyboard.press(tab)
    await expect(line5).toBeFocused()
    await page.keyboard.press(tab)
    await expect(region.getByRole('button', { name: 'return value(key)', exact: true })).toBeFocused()
    await page.keyboard.press(tab)
    await page.keyboard.press('Enter')
    await expect(line3).toHaveAccessibleName('Line 3: return MISS')

    await line4.press('Enter')
    await region.getByRole('button', { name: 'leave order unchanged', exact: true }).press('Space')
    await line5.press('Enter')
    await region.getByRole('button', { name: 'return value(key)', exact: true }).press('Enter')
    await region.getByRole('button', { name: 'Run trace' }).press('Enter')
    await expect(region.getByRole('status')).toContainText('A stays least recent')
    await expect(region.getByText('Evicts A', { exact: true })).toBeVisible()
    await expect(region.getByText('Returns 12', { exact: true })).toBeVisible()

    await region.getByRole('button', { name: 'Remove line 4' }).press('Enter')
    await expect(line4).toBeFocused()
    await expect(line4).toHaveAccessibleName('Line 4: empty')
    await expect(region.getByRole('button', { name: 'Run trace' })).toBeDisabled()
    await expect(region.getByText('Evicts A', { exact: true })).toHaveCount(0)
    await region.getByRole('button', { name: 'mark_mru(key)', exact: true }).press('Enter')
    await region.getByRole('button', { name: 'Run trace' }).press('Enter')
    await expect(region.getByText('Evicts B', { exact: true })).toBeVisible()

    // Replace the existing choice directly, without removing it first.
    await region.getByRole('button', { name: 'leave order unchanged', exact: true }).press('Enter')
    await expect(line4).toHaveAccessibleName('Line 4: leave order unchanged')
    await region.getByRole('button', { name: 'Reset', exact: true }).press('Enter')
    await expect(line3).toBeFocused()
    await expect(region.getByRole('button', { name: /Line [345]: empty/ })).toHaveCount(3)
    await expect(region.getByRole('status')).toBeEmpty()
  })

  test('supports touch selection, wrong branches, direct replacement and reset at 390px', async ({ page }) => {
    await page.goto(route)
    const region = page.getByRole('region', { name: 'Complete get(key)' })
    await region.getByRole('button', { name: 'return value(key)', exact: true }).tap()
    await region.getByRole('button', { name: 'Line 4: empty' }).tap()
    await region.getByRole('button', { name: 'leave order unchanged', exact: true }).tap()
    await region.getByRole('button', { name: 'Line 5: empty' }).tap()
    await region.getByRole('button', { name: 'return MISS', exact: true }).tap()
    await region.getByRole('button', { name: 'Run trace' }).tap()
    const feedback = region.getByRole('status')
    await expect(feedback.getByRole('listitem')).toHaveCount(3)
    await expect(region.getByText('Lookup error', { exact: true })).toBeVisible()
    await expect(region.getByText('Evicts A', { exact: true })).toBeVisible()

    await region.getByRole('button', { name: 'Remove line 3' }).tap()
    await expect(region.getByRole('button', { name: 'Line 3: empty' })).toHaveAttribute('aria-pressed', 'true')
    await region.getByRole('button', { name: 'return MISS', exact: true }).tap()
    await region.getByRole('button', { name: 'Line 4: leave order unchanged' }).tap()
    await region.getByRole('button', { name: 'mark_mru(key)', exact: true }).tap()
    await region.getByRole('button', { name: 'Line 5: return MISS' }).tap()
    await region.getByRole('button', { name: 'return value(key)', exact: true }).tap()
    await region.getByRole('button', { name: 'Run trace' }).tap()
    await expect(feedback).toContainText('Correct.')
    await expect(region.getByText('Evicts B', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

    await region.getByRole('button', { name: 'Reset', exact: true }).tap()
    await expect(region.getByRole('button', { name: /Line [345]: empty/ })).toHaveCount(3)
    await expect(region.getByText(/Evicts [AB]/)).toHaveCount(0)
  })

  test('grades full statements in the existing Practice renderer and downloads the Python starter', async ({ page }) => {
    await page.goto(route)
    await page.getByRole('button', { name: 'Practice', exact: true }).tap()
    const practice = page.getByRole('region', { name: 'Order the body of get(key)' })
    const guard = practice.getByRole('button', { name: 'Place if key absent: return MISS', exact: true })
    const mark = practice.getByRole('button', { name: 'Place mark_mru(key)', exact: true })
    const read = practice.getByRole('button', { name: 'Place return value(key)', exact: true })
    const check = practice.getByRole('button', { name: 'Check answer' })

    await expect(check).toBeDisabled()
    await guard.tap()
    await read.tap()
    await mark.tap()
    await practice.getByRole('button', { name: 'Remove return value(key) from Line 2' }).press('Enter')
    await expect(read).toBeFocused()
    await expect(practice.getByRole('button', { name: 'Remove mark_mru(key) from Line 2' })).toBeVisible()
    await read.tap()
    await check.tap()
    await expect(practice.getByRole('status')).toContainText('Correct.')
    await expect(practice.getByRole('status')).toContainText('put(G) evicts E')

    await practice.getByRole('button', { name: 'Try again' }).tap()
    await guard.tap()
    await read.tap()
    await mark.tap()
    await check.tap()
    await expect(practice.getByRole('status')).toContainText('Not quite.')
    await expect(practice.getByRole('status')).toContainText('Correct answer')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

    await page.getByRole('button', { name: 'Write it', exact: true }).tap()
    await expect(page.getByText('def get(self, key):', { exact: false })).toBeVisible()
    await expect(page.getByText('def test_miss(self):', { exact: false })).toBeVisible()
    await expect(page.getByText('def test_hit(self):', { exact: false })).toBeVisible()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: 'Download Python starter' }).tap(),
    ])
    expect(download.suggestedFilename()).toBe('lru_get.py')
    expect(await download.failure()).toBeNull()
  })
})
