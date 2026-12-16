import { expect, test } from '@playwright/test'
import { cachingQuestions } from '../../content/questions/caching'

const surfaces = [
  ['Learn', './learn/019/'],
  ['Playground', './playground/caching/'],
  ['Practice', './practice/caching/'],
] as const

for (const [surface, route] of surfaces) {
  test(`${surface} shares the assessment lifecycle, completion, and retry UI`, async ({ page }) => {
    await page.addInitScript((savedIds) => {
      const key = 'stackwise:caching-progress'
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        questionResults: Object.fromEntries(savedIds.map((id) => [id, { attempted: true, correct: true }])),
        challengeComplete: true,
      }))
    }, cachingQuestions.slice(2).map(({ id }) => id))
    const scripts = Promise.withResolvers<void>()
    await page.route(/\/_next\/static\/chunks\/[^?]+\.js(?:\?|$)/, async (route) => {
      await scripts.promise
      await route.continue()
    })
    await page.goto(route, { waitUntil: 'commit' })
    const quiz = page.getByRole('region', { name: 'Check your understanding' })
    try {
      await expect(quiz.getByRole('status')).toHaveText('Loading your assessment…')
      await expect(quiz.getByRole('button', { name: 'Check answer' })).toHaveCount(0)
    } finally {
      scripts.resolve()
    }

    const prompt = quiz.getByRole('heading', { name: cachingQuestions[0].prompt })
    await expect(prompt).toBeVisible()
    if (surface === 'Practice') await expect(prompt).toBeFocused()
    else await expect(quiz.locator(':focus')).toHaveCount(0)
    const check = quiz.getByRole('button', { name: 'Check answer' })
    await expect(check).toBeDisabled()
    await expect(quiz.getByRole('status')).toBeEmpty()
    await expect(quiz.getByRole('img', { name: /^4 of 6 questions attempted/ }).locator('span')).toHaveCount(6)

    const correct = quiz.getByRole('button', { name: /^A / })
    await correct.press('Space')
    await expect(correct).toHaveAttribute('aria-pressed', 'true')
    await check.press('Enter')
    await expect(quiz.getByRole('status')).toContainText(cachingQuestions[0].explanation)
    await expect(correct).toHaveAccessibleName(/Correct answer$/)
    await expect(correct.locator('svg')).toBeVisible()
    const next = quiz.getByRole('button', { name: 'Next question' })
    await expect(next).toBeFocused()
    await next.press('Enter')
    await expect(quiz.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeFocused()
    const wrong = quiz.getByRole('button', { name: /^A / })
    await wrong.click()
    await check.click()
    await expect(quiz.getByRole('status')).toContainText('Not quite.')
    await expect(wrong).toHaveAccessibleName(/Your answer was incorrect$/)
    await expect(wrong.locator('svg')).toBeVisible()

    await quiz.getByRole('button', { name: 'See results' }).press('Enter')
    const retry = quiz.getByRole('button', { name: 'Review incorrect answers' })
    await expect(retry).toBeVisible()
    await page.reload()
    await expect(quiz.getByText('5 correct', { exact: true })).toBeVisible()
    await retry.press('Enter')
    await expect(quiz.getByText('Review 1 of 1', { exact: true })).toBeVisible()
    const bankProgress = quiz.getByRole('img', { name: /^6 of 6 questions attempted · 5 correct · 1 incorrect/ })
    await expect(bankProgress.locator('[data-current][data-tone="incorrect"]')).toHaveCount(1)
    await expect(quiz.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeFocused()
  })

  test(`${surface} grades and advances when storage is blocked`, async ({ page }) => {
    await page.addInitScript(() => {
      for (const name of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(window, name, { configurable: true, get() { throw new Error('Storage unavailable') } })
      }
    })
    await page.goto(route)
    const quiz = page.getByRole('region', { name: 'Check your understanding' })
    await quiz.getByRole('button', { name: /^A / }).click()
    await quiz.getByRole('button', { name: 'Check answer' }).click()
    await expect(quiz.getByRole('status').filter({ hasText: 'Correct.' })).toBeVisible()
    await expect(quiz.getByText('Browser storage is unavailable. Progress may be lost on refresh.')).toBeVisible()
    await quiz.getByRole('button', { name: 'Next question' }).click()
    await expect(quiz.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeFocused()
  })
}

test('all assessment surfaces use the same controls and fit desktop and mobile with either reading theme', async ({ page }) => {
  await page.addInitScript(() => {
    const theme = new URLSearchParams(location.search).get('theme')
    if (theme) localStorage.setItem('stackwise-reading-theme', theme)
  })
  for (const width of [320, 1920]) for (const theme of ['light', 'dark']) {
    await page.setViewportSize({ width, height: 900 })
    const geometry: string[][] = []
    for (const [surface, route] of surfaces) {
      await page.goto(route + '?theme=' + theme)
      const quiz = page.locator('[data-assessment]')
      const choice = quiz.getByRole('button', { name: /^A / })
      await expect(choice).toBeVisible()
      if (width === 320 && surface === 'Practice') {
        await expect(quiz.getByRole('heading', { name: cachingQuestions[0].prompt })).toBeFocused()
      } else if (width === 320 && surface === 'Playground') {
        await expect(page.getByRole('button', { name: 'Switch visualizer' })).not.toBeFocused()
      }
      await expect(page.locator('html')).toHaveCSS('color-scheme', surface === 'Learn' ? theme : 'dark')
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width)
      const controls: string[] = []
      for (const control of [choice, quiz.getByRole('button', { name: 'Check answer' })]) {
        const details = await control.evaluate((element) => {
          const style = getComputedStyle(element)
          const { left, right, height } = element.getBoundingClientRect()
          return { left, right, height, style: [style.minHeight, style.fontSize, style.borderRadius] }
        })
        expect(details.left).toBeGreaterThanOrEqual(0)
        expect(details.right).toBeLessThanOrEqual(width + 1)
        expect(details.height).toBeGreaterThanOrEqual(44)
        controls.push(...details.style)
      }
      geometry.push(controls)
    }
    expect(geometry).toEqual([geometry[0], geometry[0], geometry[0]])
  }
})
