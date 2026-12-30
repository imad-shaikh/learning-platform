import { expect, test, type Page } from '@playwright/test'
import { cachingPracticeQuestions } from '../../content/questions/caching-pilot'
import { cachingBlueprint } from '../../content/questions/caching-blueprint'
import type { PracticeQuestion } from '../../content/questions/types'

test.skip(process.env.STKWISE_TEST_CACHING_PRACTICE !== '1', 'This suite targets the approved-only Caching Practice export.')

async function answer(page: Page, question: PracticeQuestion, correct: boolean) {
  if (question.kind === 'choice') {
    const option = question.options.find(({ id }) => (id === question.correctOptionId) === correct)!
    await page.getByRole('button', { name: option.id.toUpperCase() + ' ' + option.label, exact: true }).press('Space')
  } else if (question.kind === 'numeric') {
    for (const field of question.fields) {
      await page.getByLabel(`${field.label} (${field.unit})`, { exact: true }).pressSequentially(String(field.value + (correct ? 0 : 1)))
    }
  } else {
    const tokens = correct ? question.expected : [...question.expected].reverse()
    for (const token of tokens) await page.getByRole('button', { name: 'Place ' + token, exact: true }).press('Space')
  }
  await page.getByRole('button', { name: 'Check answer', exact: true }).press('Space')
  const feedback = page.getByRole('status').filter({ hasText: question.explanation })
  await expect(feedback.getByText(correct ? 'Correct.' : 'Not quite.', { exact: true })).toBeVisible()
}

for (const score of [7, 8]) {
  test(`qualifying result at ${score}/10 preserves the Learn milestone and resumes checked questions`, async ({ page }) => {
    await page.goto('learn/019/')
    await page.getByRole('button', { name: 'Mark Learn complete' }).click()
    await expect(page.getByText('Learn complete. Finish Practice to complete the lesson.')).toBeVisible()
    await page.getByRole('link', { name: 'Go to Practice' }).click()
    await page.getByRole('button', { name: 'Start practice', exact: true }).click()
    for (const [index, family] of cachingBlueprint.families.entries()) {
      const item = cachingPracticeQuestions.find(({ family: candidate }) => candidate === family)!
      await expect(page.getByRole('heading', { name: item.prompt })).toBeFocused()
      if (index === 0) {
        await page.getByText('Review concept', { exact: true }).press('Enter')
        await expect(page.getByRole('link', { name: 'Read this section in Learn' })).toHaveAttribute('href', /#cache-aside-reads$/)
      }
      await answer(page, item, index < score)
      if (index === 0) {
        await page.reload()
        await page.getByRole('button', { name: 'Resume practice' }).click()
        await expect(page.getByText('Correct.', { exact: true })).toBeVisible()
      }
      if (index < 9) await page.getByRole('button', { name: 'Next question' }).press('Space')
    }
    await page.getByRole('button', { name: 'View results' }).press('Space')
    await expect(page.getByRole('heading', { name: 'Practice results' })).toBeVisible()
    await expect(page.getByText(`${score} / 10 correct`)).toBeVisible()
    if (score === 8) {
      await expect(page.getByText('Practice complete.', { exact: true })).toBeVisible()
      await page.getByRole('button', { name: 'Practice again', exact: true }).click()
      await answer(page, cachingPracticeQuestions[0], false)
      await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
      await expect(page.getByText('Practice complete', { exact: true })).toBeVisible()
      await page.getByRole('navigation', { name: 'Caching module navigation' }).getByRole('link', { name: 'Learn' }).click()
      await expect(page.getByText('Lesson finished.', { exact: true })).toBeVisible()
      await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Practice' }).click()
      await expect(page.getByText('Practice complete', { exact: true })).toBeVisible()
      await expect(page.getByRole('progressbar')).toHaveCount(0)
    } else {
      await page.getByRole('button', { name: 'Review missed', exact: true }).click()
      await expect(page.getByRole('button', { name: 'Question 1, unanswered' })).toHaveAttribute('aria-current', 'step')
      const firstMiss = cachingPracticeQuestions.find(({ id }) => id === 'caching-invalidation-transfer')!
      await answer(page, firstMiss, true)
      await page.getByRole('button', { name: 'Next question' }).click()
      await page.reload()
      await page.getByRole('button', { name: 'Resume review' }).click()
      await expect(page.getByRole('button', { name: 'Question 2, unanswered' })).toHaveAttribute('aria-current', 'step')
      await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
      await expect(page.getByRole('button', { name: 'Last practice results' })).toBeVisible()
      await expect(page.getByText(/Check all 10 questions/)).toBeVisible()
    }
  })
}

test('timed cancellation preserves untimed input and expiry submits without awarding completion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.install()
  await page.goto('practice/caching/')
  await page.getByRole('button', { name: 'Start practice', exact: true }).click()
  await page.getByRole('button', { name: 'B Read-through', exact: true }).click()
  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await page.getByLabel('Time limit').selectOption('4')
  await page.getByRole('button', { name: 'Start timed' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Check answer' })).toHaveCount(0)
  await expect(page.getByText('Review concept', { exact: true })).toHaveCount(0)
  const timedChoice = page.getByRole('group', { name: /what happens on a cache hit/i }).getByRole('button').first()
  await timedChoice.press('Space')

  page.once('dialog', (dialog) => dialog.dismiss())
  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await page.getByText('Answer history', { exact: true }).click()
  await expect(page.getByText('No saved answers yet.')).toBeVisible()
  await page.getByRole('button', { name: 'Resume practice' }).click()
  await expect(page.getByRole('button', { name: 'B Read-through', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await page.getByRole('button', { name: 'Start timed' }).click()
  await timedChoice.press('Space')
  await page.clock.fastForward(241_000)
  await expect(page.getByRole('heading', { name: 'Timed assessment results' })).toBeVisible()
  await expect(page.getByText('1 / 6 correct')).toBeVisible()
  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await expect(page.getByText(/Check all 10 questions/)).toBeVisible()
  await page.getByText('Answer history', { exact: true }).click()
  await expect(page.getByRole('group', { name: 'Answer history' }).locator('ol > li')).toHaveCount(1)
  expect(await page.locator('body').evaluate((body) => body.scrollWidth <= window.innerWidth)).toBe(true)
})

test('blocked storage retains checks in the document and reports the limitation', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage blocked', 'QuotaExceededError') }
  })
  await page.goto('practice/caching/')
  await page.getByRole('button', { name: 'Start practice', exact: true }).click()
  await answer(page, cachingPracticeQuestions[6], true)
  await expect(page.getByText(/Browser storage is unavailable/)).toBeVisible()
  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await page.getByText('Answer history', { exact: true }).click()
  await expect(page.getByRole('group', { name: 'Answer history' }).locator('ol > li')).toHaveCount(1)
})

test('asks before leaving a timed session with browser Back', async ({ page }) => {
  await page.goto('practice/')
  await page.getByRole('link', { name: 'Open practice' }).and(page.locator('a[href$="/practice/caching/"]')).click()
  await page.getByRole('button', { name: 'Start timed' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  await page.evaluate(() => history.back())
  const dialog = page.getByRole('dialog', { name: 'Cancel timed assessment?' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Keep working' }).click()
  await expect(page).toHaveURL(/\/practice\/caching\/$/)
  await expect(page.getByRole('timer')).toBeVisible()
  await page.evaluate(() => history.back())
  await dialog.getByRole('button', { name: 'Discard and leave' }).click()
  await expect(page).toHaveURL(/\/practice\/$/)
  await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible()
})

test('submits timed answers explicitly and distinguishes unchecked questions', async ({ page }) => {
  await page.goto('practice/caching/')
  await page.getByRole('button', { name: 'Start timed' }).click()
  const option = page.getByRole('button', { name: /^A The value is served/ })
  await option.press('Space')
  await expect(option).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('Correct.', { exact: true })).toHaveCount(0)
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Submit assessment' }).press('Enter')
  await expect(page.getByText('1 / 6 correct')).toBeVisible()
  await expect(page.getByText('Unanswered', { exact: true })).toHaveCount(5)
})

test('keeps the primary action in place and shows the selected and correct answers separately', async ({ page }) => {
  await page.goto('practice/caching/')
  await page.getByRole('button', { name: 'Start practice', exact: true }).click()
  await page.getByRole('button', { name: 'Question 2, unanswered' }).click()
  const check = page.getByRole('button', { name: 'Check answer', exact: true })
  const previous = page.getByRole('button', { name: 'Previous', exact: true })
  const item = cachingPracticeQuestions.find(({ id }) => id === 'caching-write-ack')!
  const rightEdge = () => page.getByRole('button', { name: /^(Check answer|Next question)$/ })
    .evaluate((element) => element.getBoundingClientRect().right)
  const right = await rightEdge()
  const left = await previous.evaluate((element) => element.getBoundingClientRect().right)
  expect(left).toBeLessThan(right)
  await expect(check).toBeDisabled()
  await answer(page, item, false)
  const next = page.getByRole('button', { name: 'Next question', exact: true })
  await expect(next).toBeFocused()
  expect(await rightEdge()).toBeCloseTo(right)
  await expect(page.getByRole('button', { name: /Your answer was incorrect/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: /Correct answer/ })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByRole('status').filter({ hasText: item.explanation })).toBeVisible()

  await next.press('Space')
  await expect(page.locator('dt').filter({ hasText: 'Operations in order' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Write-through/ })).toHaveCount(0)
  await expect(page.getByText('Not quite.', { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Question 4, unanswered' }).press('Enter')
  await expect(page.locator('dt').filter({ hasText: 'Capacity' })).toBeVisible()
  const place = page.getByRole('button', { name: 'Place A' })
  const clear = page.getByRole('button', { name: 'Clear', exact: true })
  await expect(clear).toBeDisabled()
  await place.press('Space')
  const filledSlot = page.getByRole('button', { name: 'Remove A from Oldest insertion' })
  await expect(filledSlot).toHaveText('Oldest insertionA')
  await expect(filledSlot.locator('svg')).toHaveCount(0)
  await filledSlot.click()
  await expect(place).toBeFocused()
  await expect(clear).toBeDisabled()
  await place.press('Space')
  await filledSlot.press('Enter')
  await expect(place).toBeFocused()
  await place.press('Space')
  await clear.press('Space')
  await expect(place).toBeFocused()
  await expect(check).toBeDisabled()
  await page.getByRole('button', { name: 'Question 7, unanswered' }).press('Enter')
  await expect(page.getByLabel('Hit rate (%)')).toBeVisible()
  await expect(place).toHaveCount(0)
  await page.getByRole('button', { name: 'Question 1, unanswered' }).press('Enter')
  await expect(page.getByRole('button', { name: 'B Read-through', exact: true })).toBeVisible()
  await expect(page.getByLabel('Hit rate (%)')).toHaveCount(0)
  await answer(page, cachingPracticeQuestions[6], true)
  const nav = page.getByRole('navigation', { name: 'Questions' })
  const correct = nav.getByRole('button', { name: 'Question 1, correct' })
  const incorrect = nav.getByRole('button', { name: 'Question 2, incorrect' })
  await expect(correct).toHaveText('1')
  await expect(correct).toHaveCSS('color', 'rgb(138, 216, 203)')
  await expect(correct).toHaveAttribute('aria-current', 'step')
  await expect(correct).toHaveCSS('scale', '1.06')
  await expect(incorrect).toHaveText('2')
  await expect(incorrect).toHaveCSS('color', 'rgb(239, 163, 156)')
  await expect(nav.locator('svg')).toHaveCount(0)
})

test('keeps mobile navigation visible and reuses the result review in answer history', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('practice/caching/')
  const info = page.getByLabel('How mastery is estimated')
  await info.press('Enter')
  const formula = page.getByText(/latest answer in each family/)
  await expect(formula).toBeVisible()
  await info.press('Escape')
  await expect(formula).toBeHidden()
  await expect(info).toBeFocused()

  await page.getByRole('button', { name: 'Start practice', exact: true }).click()
  const nav = page.getByRole('navigation', { name: 'Questions' })
  const previous = page.getByRole('button', { name: 'Previous', exact: true })
  const navY = await nav.evaluate((el) => el.getBoundingClientRect().top)
  const actionsY = await previous.evaluate((el) => el.getBoundingClientRect().top)
  expect(navY).toBeLessThan(actionsY)
  await expect(nav.getByRole('button', { name: 'Question 1, unanswered' })).toHaveAttribute('aria-current', 'step')
  const item = cachingPracticeQuestions[6]
  await answer(page, item, false)
  await expect(nav.getByRole('button', { name: 'Question 1, incorrect' })).toHaveAttribute('aria-current', 'step')
  await expect(page.getByText(/Question 1 of 10|1 checked of 10/)).toHaveCount(0)

  await page.getByRole('link', { name: 'Caching practice', exact: true }).click()
  await page.getByText('Answer history', { exact: true }).press('Enter')
  const history = page.getByRole('group', { name: 'Answer history' })
  await history.locator('details > summary').filter({ hasText: item.prompt }).press('Enter')
  await expect(history.getByText('Cache-aside', { exact: true })).toBeVisible()
  await expect(history.getByText('Read-through', { exact: true })).toBeVisible()
  await expect(history.getByText(item.explanation, { exact: true })).toBeVisible()
  await expect(history.getByText('Your answer', { exact: true }).locator('..')).toHaveAttribute('data-outcome', 'incorrect')
  await expect(history.getByText('Correct answer', { exact: true }).locator('..')).toHaveAttribute('data-outcome', 'correct')
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 320)
})
