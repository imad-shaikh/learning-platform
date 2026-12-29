import { expect, test } from '@playwright/test'
import { binarySearchTreeQuestions } from '../../content/questions/binary-search-trees'
import { cachingQuestions } from '../../content/questions/caching'

const canonicalCachingSection = /\/learn\/019\/#cache-aside-reads$/

test('Learn and Playground share matching quiz selections and expose their practice route', async ({ page }) => {
  await page.goto('./learn/019/')
  const learnQuiz = page.getByRole('region', { name: 'Check your understanding' })
  await expect(learnQuiz.getByRole('heading', { name: cachingQuestions[0].prompt })).toBeVisible()
  const choice = learnQuiz.getByRole('button', { name: /^A The value is served from the cache/ })
  await choice.click()
  await expect(choice).toHaveAttribute('aria-pressed', 'true')
  await expect(learnQuiz.getByRole('button', { name: 'Check answer' })).toBeEnabled()
  await expect(learnQuiz.getByRole('link', { name: 'Continue in Practice' })).toHaveAttribute('href', /\/practice\/caching\/$/)
  await learnQuiz.getByRole('link', { name: 'Continue in Practice' }).click()
  await expect(page.getByRole('heading', { name: cachingQuestions[0].prompt })).toBeVisible()
  await expect(page.getByRole('button', { name: /^A The value is served from the cache/ })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('button', { name: /^B The cache deletes the value/ }).click()
  await page.getByRole('navigation', { name: 'Caching module navigation' }).getByRole('link', { name: 'Learn', exact: true }).click()
  const otherChoice = learnQuiz.getByRole('button', { name: /^B The cache deletes the value/ })
  await expect(otherChoice).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(otherChoice).toHaveAttribute('aria-pressed', 'true')
  await choice.click()

  await page.goto('./playground/caching/')
  const playgroundQuiz = page.getByRole('region', { name: 'Check your understanding' })
  await expect(playgroundQuiz.getByRole('heading', { name: cachingQuestions[0].prompt })).toBeVisible()
  const matchingChoice = playgroundQuiz.getByRole('button', { name: /^A The value is served from the cache/ })
  await expect(matchingChoice).toHaveAttribute('aria-pressed', 'true')
  await matchingChoice.click()
  await playgroundQuiz.getByRole('button', { name: 'Check answer' }).click()
  await expect(playgroundQuiz.getByRole('status')).toContainText('Correct.')
  await expect(page.locator('[data-learning-header]')).toContainText('1 / 6 reviewed')
  await page.goto('./practice/caching/')
  await expect(page.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeVisible()
  await expect(page.getByRole('img', { name: '1 of 6 questions attempted · 1 correct · 0 incorrect.' })).toBeVisible()
})

test('Practice references open and close without losing an unanswered draft or feedback', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('./practice/caching/')
  const disclosure = page.locator('details').filter({ hasText: 'Lesson reference' })
  const summary = page.getByText('Lesson reference', { exact: true })
  await expect(summary).toBeVisible()
  await expect(page.getByRole('link', { name: 'Read this section in Learn' })).toHaveCount(0)
  const question = page.getByRole('heading', { name: cachingQuestions[0].prompt })
  const correctChoice = page.getByRole('button', { name: /^A The value is served from the cache/ })
  await correctChoice.click()
  await summary.focus()
  await summary.press('Enter')
  await expect(disclosure).toHaveAttribute('open', '')
  await expect(page.getByRole('link', { name: 'Read this section in Learn' })).toHaveAttribute('href', canonicalCachingSection)
  await expect(disclosure).toContainText('With cache-aside, the app checks the cache first.')
  await summary.click()
  await expect(correctChoice).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Check answer' }).click()
  await summary.click()
  await expect(page.getByRole('status')).toContainText('Correct.')
  await expect(question).toBeVisible()
  const actionsFit = await page.locator('[data-assessment]').getByRole('button', { name: 'Next question' }).locator('..').evaluate((row) => {
    const bounds = row.getBoundingClientRect()
    return [...row.children].every((child) => {
      const control = child.getBoundingClientRect()
      return control.left >= bounds.left && control.right <= bounds.right + 1
    })
  })
  expect(actionsFit).toBe(true)
  const documentIds = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(new Set(documentIds).size).toBe(documentIds.length)
  const sectionLink = page.getByRole('link', { name: 'Read this section in Learn' })
  await summary.click()
  await expect(sectionLink).toBeHidden()
  await expect(page.getByRole('status')).toContainText('Correct.')
  await summary.click()
  await sectionLink.click()
  await expect(page).toHaveURL(canonicalCachingSection)
  await expect(page.locator('#cache-aside-reads')).toBeInViewport()
})

test('AVL uses only its registered lesson questions and switching tree type preserves the engine', async ({ page }) => {
  const avlQuestions = binarySearchTreeQuestions.filter(({ lessonId }) => lessonId === 'avl-trees')
  await page.goto('./learn/avl-trees/')
  const quiz = page.getByRole('region', { name: 'Check your understanding' })
  await expect(quiz.getByRole('heading', { name: avlQuestions[0].prompt })).toBeVisible()
  await expect(quiz.getByRole('heading', { name: binarySearchTreeQuestions[0].prompt })).toHaveCount(0)
  const lessonIds = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(new Set(lessonIds).size).toBe(lessonIds.length)
  await quiz.getByRole('button', { name: /^B RR; 20 becomes the root/ }).click()
  await expect(quiz.getByRole('button', { name: /^B RR; 20 becomes the root/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(quiz.getByRole('link', { name: 'Continue in Practice' })).toHaveAttribute('href', /\/practice\/binary-search-trees\/\?lesson=avl-trees$/)

  await page.goto('./playground/binary-search-trees/')
  const treeType = page.getByRole('combobox', { name: 'Tree type' })
  await treeType.selectOption('avl')
  const avlQuiz = page.getByRole('region', { name: 'Check your understanding' })
  await expect(avlQuiz.getByRole('heading', { name: avlQuestions[0].prompt })).toBeVisible()
  const avlChoice = avlQuiz.getByRole('button', { name: /^A LL; 10 becomes the root/ })
  await avlChoice.click()
  await treeType.selectOption('bst')
  const bstQuiz = page.getByRole('region', { name: 'Check your understanding' })
  await expect(bstQuiz.getByRole('heading', { name: binarySearchTreeQuestions[0].prompt })).toBeVisible()
  await treeType.selectOption('avl')
  await expect(page.getByRole('region', { name: 'Check your understanding' }).getByRole('button', { name: /^A LL; 10 becomes the root/ })).toHaveAttribute('aria-pressed', 'true')
  await avlQuiz.getByRole('link', { name: 'Continue in Practice' }).click()
  await expect(page.getByRole('heading', { name: binarySearchTreeQuestions[0].prompt })).toBeVisible()
  await expect(page.locator('[data-assessment] button[aria-pressed="true"]')).toHaveCount(0)
  await page.goBack()
  await page.getByRole('combobox', { name: 'Tree type' }).selectOption('avl')
  await expect(avlChoice).toHaveAttribute('aria-pressed', 'true')
})

test('canonical reference headings stay unique and incorrect progress survives history navigation', async ({ page }) => {
  await page.goto('./practice/caching/')
  await page.getByRole('button', { name: /^B The cache deletes the value/ }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByRole('status')).toContainText('Not quite.')
  await page.getByText('Lesson reference', { exact: true }).click()
  await page.getByRole('link', { name: 'Read this section in Learn' }).click()
  await expect(page).toHaveURL(canonicalCachingSection)
  const headingIds = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id))
  expect(new Set(headingIds).size).toBe(headingIds.length)
  await page.goBack()
  await expect(page.getByRole('img', { name: '1 of 6 questions attempted · 0 correct · 1 incorrect.' })).toBeVisible()
  await page.goForward()
  await expect(page).toHaveURL(canonicalCachingSection)
  await page.goBack()
  await page.reload()
  await expect(page.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeVisible()
  await expect(page.getByRole('img', { name: '1 of 6 questions attempted · 0 correct · 1 incorrect.' })).toBeVisible()
})

test('inline checks can review incorrect answers and update the shared result', async ({ page }) => {
  await page.addInitScript((ids: string[]) => {
    const key = 'stackwise:caching-progress'
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        questionResults: Object.fromEntries(ids.map((id) => [id, { attempted: true, correct: true }])),
        challengeComplete: false,
      }))
    }
  }, cachingQuestions.slice(1).map(({ id }) => id))
  await page.goto('./learn/019/')
  const quiz = page.getByRole('region', { name: 'Check your understanding' })
  await quiz.getByRole('button', { name: /^B / }).click()
  await quiz.getByRole('button', { name: 'Check answer' }).press('Enter')
  const results = quiz.getByRole('button', { name: 'See results' })
  await expect(results).toBeFocused()
  await results.press('Enter')
  await expect(quiz.getByRole('heading', { name: 'Check complete' })).toBeFocused()
  await quiz.getByRole('button', { name: 'Review incorrect answers' }).click()
  await expect(quiz.getByRole('heading', { name: cachingQuestions[0].prompt })).toBeFocused()
  await quiz.getByRole('button', { name: /^A / }).click()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  await quiz.getByRole('link', { name: 'Continue in Practice' }).click()
  await expect(page.getByText('You answered 6 of 6 questions, with 6 correct and 0 to revisit.')).toBeVisible()
})

test('inline checks avoid autofocus and can grade and advance with storage unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    for (const key of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, key, {
        configurable: true,
        get() { throw new Error('Storage blocked for test') },
      })
    }
  })
  await page.goto('./learn/019/')
  const quiz = page.getByRole('region', { name: 'Check your understanding' })
  await expect(quiz.getByRole('heading', { name: cachingQuestions[0].prompt })).toBeVisible()
  await expect(quiz.locator(':focus')).toHaveCount(0)
  await quiz.getByRole('button', { name: /^A / }).click()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  await expect(quiz.getByText('Correct.', { exact: true })).toBeVisible()
  await expect(quiz.getByText('Browser storage is unavailable. Progress may be lost on refresh.')).toBeVisible()
  await quiz.getByRole('button', { name: 'Next question' }).click()
  await expect(quiz.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeVisible()
})
