import { expect, test } from '@playwright/test'
import { cachingPracticeQuestions } from '../../content/questions/caching-pilot'

const lruQuestion = cachingPracticeQuestions.find(({ id }) => id === 'caching-lru-get-recency')!
const learnRoute = './learn/019/#lru-get-exercise'

test.describe('Caching LRU get @publication', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('fills, replaces, clears and resets by keyboard at 390px', async ({ page, browserName }) => {
    const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
    await page.goto(learnRoute)
    const region = page.getByRole('region', { name: 'Complete get(key)' })
    const editor = region.getByRole('group', { name: 'Pseudocode for get(key)' })
    await expect(page.getByRole('article').getByRole('region', { name: 'Complete get(key)' })).toBeVisible()
    await expect.poll(() => page.locator('#lru-get-exercise').evaluate((heading) =>
      heading.getBoundingClientRect().top - document.querySelector('[data-learning-header]')!.getBoundingClientRect().bottom,
    )).toBeGreaterThanOrEqual(0)
    expect(await page.locator('#lru-get-exercise').evaluate((heading) => {
      const lru = document.getElementById('least-recently-used-lru')!
      const capacity = document.getElementById('cache-capacity-and-eviction')!
      return Boolean(lru.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING) &&
        Boolean(heading.compareDocumentPosition(capacity) & Node.DOCUMENT_POSITION_FOLLOWING)
    })).toBe(true)
    const line3 = editor.getByRole('button', { name: /^Line 3:/ })
    const line4 = editor.getByRole('button', { name: /^Line 4:/ })
    const line5 = editor.getByRole('button', { name: /^Line 5:/ })
    const check = region.getByRole('button', { name: 'Check', exact: true })
    const feedback = region.getByRole('status')

    await expect(check).toBeDisabled()
    await line3.focus()
    await expect(line3).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(tab)
    await expect(line4).toBeFocused()
    await page.keyboard.press('Space')
    const mark = region.getByRole('button', { name: 'mark_mru(key)', exact: true })
    await expect(mark).toBeFocused()
    await expect(mark).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press(tab)
    await page.keyboard.press('Space')
    await expect(line4).toHaveAccessibleName('Line 4: leave order unchanged')
    await expect(line5).toHaveAttribute('aria-pressed', 'true')

    // Fill line 3 out of order. The picker skips the already filled line 4.
    await line3.press('Enter')
    await expect(region.getByRole('button', { name: 'return value(key)', exact: true })).toBeFocused()
    await page.keyboard.press(tab)
    await page.keyboard.press('Enter')
    await expect(line3).toHaveAccessibleName('Line 3: return MISS')
    await expect(line5).toHaveAttribute('aria-pressed', 'true')
    await expect(region.getByRole('button', { name: 'return MISS', exact: true })).toBeFocused()
    await page.keyboard.press(tab)
    await page.keyboard.press('Space')
    await expect(editor.getByRole('button')).toHaveCount(3)
    await expect(check).toBeFocused()
    await expect(check).toHaveCSS('outline-style', 'solid')
    await expect(feedback).toBeEmpty()
    await page.keyboard.press('Enter')
    await expect(feedback).toContainText('A stays least recent')
    await expect(region.getByText('Evicts A', { exact: true })).toBeVisible()

    // Enter opens a filled slot for replacement. Space can activate a filled slot too.
    await line4.press('Enter')
    await expect(line4).toHaveAttribute('aria-pressed', 'true')
    await expect(mark).toBeFocused()
    await page.keyboard.press('Space')
    await expect(line4).toHaveAccessibleName('Line 4: mark_mru(key)')
    await expect(feedback).toBeEmpty()
    await page.keyboard.press('Enter')
    await expect(region.getByText('Evicts B', { exact: true })).toBeVisible()

    await line3.press('Space')
    await expect(line3).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press(tab)
    await page.keyboard.press(tab)
    const clear = region.getByRole('button', { name: 'Clear line 3', exact: true })
    await expect(clear).toBeFocused()
    await expect(clear).toHaveCSS('outline-style', 'solid')
    await page.keyboard.press('Space')
    await expect(line3).toBeFocused()
    await expect(line3).toHaveAccessibleName('Line 3: empty')
    await expect(check).toBeDisabled()
    await expect(feedback).toBeEmpty()

    await region.getByRole('button', { name: 'Reset', exact: true }).press('Enter')
    await expect(line3).toBeFocused()
    await expect(editor.getByRole('button', { name: /Line [345]: empty/ })).toHaveCount(3)
  })

  test('fills with wraparound, clears and replaces by touch at 390px', async ({ page }) => {
    await page.goto(learnRoute)
    const region = page.getByRole('region', { name: 'Complete get(key)' })
    const line3 = region.getByRole('button', { name: /^Line 3:/ })
    const line4 = region.getByRole('button', { name: /^Line 4:/ })
    const line5 = region.getByRole('button', { name: /^Line 5:/ })
    const check = region.getByRole('button', { name: 'Check', exact: true })
    const feedback = region.getByRole('status')

    await line4.tap()
    await region.getByRole('button', { name: 'leave order unchanged', exact: true }).tap()
    await expect(line5).toHaveAttribute('aria-pressed', 'true')
    await region.getByRole('button', { name: 'return MISS', exact: true }).tap()
    await expect(line3).toHaveAttribute('aria-pressed', 'true')
    await region.getByRole('button', { name: 'return value(key)', exact: true }).tap()
    await expect(check).toBeEnabled()
    await expect(feedback).toBeEmpty()
    await check.tap()
    await expect(feedback.getByRole('listitem')).toHaveCount(3)
    await expect(region.getByText('Lookup error', { exact: true })).toBeVisible()
    await expect(region.getByText('Evicts A', { exact: true })).toBeVisible()

    await line3.tap()
    await expect(line3).toHaveAttribute('aria-pressed', 'true')
    await region.getByRole('button', { name: 'Clear line 3', exact: true }).tap()
    await expect(line3).toHaveAccessibleName('Line 3: empty')
    await expect(line3).toHaveAttribute('aria-pressed', 'true')
    await expect(check).toBeDisabled()
    await expect(feedback).toBeEmpty()
    await region.getByRole('button', { name: 'return MISS', exact: true }).tap()

    await line4.tap()
    await expect(line4).toHaveAttribute('aria-pressed', 'true')
    await region.getByRole('button', { name: 'mark_mru(key)', exact: true }).tap()
    await expect(line4).toHaveAccessibleName('Line 4: mark_mru(key)')
    await line5.tap()
    await region.getByRole('button', { name: 'return value(key)', exact: true }).tap()
    await expect(line5).toHaveAccessibleName('Line 5: return value(key)')
    await expect(feedback).toBeEmpty()
    await check.tap()
    await expect(feedback).toContainText('Correct.')
    await expect(region.getByText('Evicts B', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)

    await region.getByRole('button', { name: 'Reset', exact: true }).tap()
    await expect(region.getByRole('button', { name: /Line [345]: empty/ })).toHaveCount(3)
    await expect(region.getByText(/Evicts [AB]/)).toHaveCount(0)
  })

  test('grades and reviews the recency question in a regular Caching session at 390px', async ({ page }) => {
    await page.goto('./practice/caching/')
    const question = page.getByRole('heading', { name: lruQuestion.prompt })
    const overview = page.getByRole('link', { name: 'Caching practice', exact: true })
    const check = page.getByRole('button', { name: 'Check answer', exact: true })
    const feedback = page.getByRole('status').filter({ hasText: lruQuestion.explanation })

    await expect(page.getByRole('button', { name: 'Try the LRU question', exact: true })).toHaveCount(0)
    await page.getByRole('button', { name: 'Start practice', exact: true }).tap()
    await page.getByRole('navigation', { name: 'Questions' }).getByRole('button', { name: 'Question 3, unanswered' }).tap()
    await expect(question).toBeVisible()
    await page.getByText('Review concept', { exact: true }).tap()
    await expect(page.getByRole('link', { name: 'Read this section in Learn' })).toHaveAttribute('href', /#least-recently-used-lru$/)
    await page.getByRole('button', { name: 'B N', exact: true }).tap()
    await check.tap()
    await expect(feedback).toContainText('Not quite.')
    await overview.tap()

    await page.getByRole('button', { name: 'Review missed', exact: true }).tap()
    await expect(question).toBeVisible()
    await page.getByRole('button', { name: 'C K', exact: true }).tap()
    await check.tap()
    await expect(feedback).toContainText('Correct.')
    await overview.tap()
    await page.getByRole('button', { name: 'Resume practice', exact: true }).tap()
    await expect(question).toBeVisible()
    await expect(page.getByRole('button', { name: 'B N Your answer was incorrect', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(feedback).toContainText('Not quite.')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  })
})
