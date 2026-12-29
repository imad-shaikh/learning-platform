import { expect, test } from '@playwright/test'

test.skip(process.env.STKWISE_TEST_TREE_PRACTICE !== '1', 'This suite targets the review-candidate export.')

const route = 'practice/binary-search-trees/'

test('each lesson assessment is titled, linkable and resumes independently', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })

  await page.goto(route + '?lesson=avl-trees')
  await expect(page.getByRole('heading', { name: 'AVL trees practice' })).toBeVisible()
  await expect(page.getByRole('tab', { name: 'AVL trees' })).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('button', { name: 'Start practice', exact: true }).click()
  await expect(page.getByRole('tab')).toHaveCount(0)

  await page.goto(route)
  await expect(page.getByRole('heading', { name: 'Binary search trees practice' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start practice', exact: true })).toBeVisible()
  await page.getByRole('tab', { name: 'AVL trees' }).click()
  await expect(page.getByRole('button', { name: 'Resume practice' })).toBeVisible()
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => key.endsWith('-progress'))))
    .toEqual(['stackwise:avl-trees-progress'])
  expect(errors).toEqual([])
})

for (const lesson of [{ query: '', size: 5 }, { query: '?lesson=avl-trees', size: 4 }]) {
  test(`timed run of ${lesson.size} cannot be discarded by a lesson switch and submits at expiry`, async ({ page }) => {
    await page.clock.install()
    await page.goto(route + lesson.query)
    await page.getByLabel('Time limit').selectOption('4')
    await page.getByRole('button', { name: 'Start timed assessment' }).click()
    await expect(page.getByRole('timer')).toBeVisible()
    await expect(page.getByRole('tab')).toHaveCount(0)
    await expect(page.getByRole('navigation', { name: 'Questions' }).getByRole('button')).toHaveCount(lesson.size)
    await page.clock.runFor(4 * 60_000 + 500)
    await expect(page.getByRole('heading', { name: 'Timed assessment results' })).toBeVisible()
    await expect(page.getByText(`0 / ${lesson.size} correct`)).toBeVisible()
  })
}

test('the AVL lesson Practice links open the AVL assessment', async ({ page }) => {
  for (const link of [
    () => page.getByRole('link', { name: 'Continue in Practice', exact: true }),
    () => page.getByRole('navigation', { name: 'Binary search trees module navigation' }).getByRole('link', { name: 'Practice', exact: true }),
  ]) {
    await page.goto('learn/avl-trees/')
    await link().click()
    await expect(page).toHaveURL(/\?lesson=avl-trees$/)
    await expect(page.getByRole('heading', { name: 'AVL trees practice' })).toBeVisible()
  }
})

test('saved AVL answers appear in AVL practice and completion is shown per lesson', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('stackwise:binary-search-trees-progress', JSON.stringify({
      questionResults: { 'avl-rr-insertion': { attempted: true, correct: true } }, challengeComplete: true,
    }))
    localStorage.setItem('stackwise:avl-trees-progress', JSON.stringify({ questionResults: {}, practicePassed: true }))
  })
  await page.goto(route + '?lesson=avl-trees')
  await expect(page.getByText('1 of 5 families assessed')).toBeVisible()
  await page.goto('practice/')
  await expect(page.getByText('AVL trees: Practice complete')).toBeVisible()
  await expect(page.getByText('Binary search trees: Practice complete')).toHaveCount(0)
})

test('each lesson page shows its own completion and attempted count', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('stackwise:avl-trees-progress', JSON.stringify({
      questionResults: { 'avl-rr-insertion': { attempted: true, correct: true } }, practicePassed: true, learnComplete: true,
    }))
  })
  const header = page.locator('[data-learning-header]')
  await page.goto('learn/avl-trees/')
  await expect(header.getByText(/^1 \/ \d+ reviewed$/)).toBeVisible()
  await expect(page.getByText('Lesson finished.')).toBeVisible()
  await page.goto('learn/binary-search-trees/')
  await expect(header.getByText(/^0 \/ \d+ reviewed$/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Mark Learn complete' })).toBeVisible()
  await expect(page.getByText('Lesson finished.')).toHaveCount(0)
})
