import { requestCacheItem } from '../helpers/cache-experiment'
import { articleIds } from '../../content/manifest'
import { expect, test } from '@playwright/test'
import { binarySearchTreeQuestions } from '../../content/questions/binary-search-trees'

test('core product navigation is available', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle('stkwise — Learn computer science by doing.')
  await expect(page.getByRole('heading', { name: 'stkwise' })).toBeVisible()
  await expect(page.getByText('Learn the stack.', { exact: true })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible()

  await page.getByRole('link', { name: 'Learn', exact: true }).click()
  await expect(page).toHaveURL(/\/learn\/$/)
  await expect(page.getByRole('heading', { name: 'Learn', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'All lessons', exact: true })).toBeVisible()

  await page.getByRole('link', { name: 'Playground', exact: true }).click()
  await expect(page).toHaveURL(/\/playground\/$/)
  await expect(page.getByRole('heading', { name: 'Explore systems in motion.' })).toBeVisible()
  await page.getByRole('link', { name: /Open visualizer/ }).first().click()
  await expect(page).toHaveURL(/\/playground\/load-balancing\/$/)
  await expect(page.getByRole('heading', { name: 'Load Balancing Simulator' })).toBeVisible()
  await page.getByLabel('Routing strategy').selectOption('least-connections')
  await page.getByRole('button', { name: 'Step 100 ms' }).click()
  await expect(page.getByText('0.1s')).toBeVisible()

  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/$/)
  await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Start review' }).first().click()
  await expect(page).toHaveURL(/\/practice\/load-balancing\/$/)
  await expect(page.getByRole('heading', { name: 'What is the primary responsibility of a load balancer?' })).toBeVisible()
  await page.getByRole('button', { name: /Distribute requests across available/ }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Correct.' })).toContainText('Correct.')
  await page.reload()
  await expect(page.getByRole('img', { name: '1 of 7 questions attempted · 1 correct · 0 incorrect.' })).toBeVisible()
})

test('pathfinding demo compares algorithms without changing the maze', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  const playground = page.locator('#playground')
  const actions = playground.locator('[class*="actions"]')
  const controlGroups = actions.locator('div[class*="controlGroup"]')
  const controlGeometry = () => actions.evaluate((row) => {
    const card = row.closest('article')!.getBoundingClientRect()
    return [...row.querySelectorAll('select, button')].map((control) => {
      const box = control.getBoundingClientRect()
      return { x: Math.round(box.x - card.x), y: Math.round(box.y - card.y), width: Math.round(box.width), height: Math.round(box.height) }
    })
  })
  const wallCount = await playground.getByRole('gridcell', { name: /^Wall cell/ }).count()

  const desktopControlGeometry = await controlGeometry()
  const desktopControlY = desktopControlGeometry.map((control) => control.y)
  expect(Math.max(...desktopControlY) - Math.min(...desktopControlY)).toBeLessThanOrEqual(1)

  await playground.getByLabel('Pathfinding algorithm').selectOption('dfs')
  await expect(playground.getByRole('button', { name: 'Run DFS' })).toBeVisible()
  await expect(playground.getByRole('gridcell', { name: /^Wall cell/ })).toHaveCount(wallCount)
  await playground.getByRole('button', { name: 'Run DFS' }).click()
  await expect(playground.getByText(/Found a path through/)).toBeVisible({ timeout: 10000 })
  await expect(playground.getByText(/explored/)).toBeVisible()
  await expect(playground.getByText(/path length/)).toBeVisible()
  expect(await controlGeometry()).toEqual(desktopControlGeometry)

  await playground.getByLabel('Pathfinding algorithm').selectOption('a-star')
  await expect(playground.getByRole('gridcell', { name: /^Wall cell/ })).toHaveCount(wallCount)
  await playground.getByRole('button', { name: /Run A\*/ }).click()
  await expect(playground.getByText(/Found a path through/)).toBeVisible({ timeout: 10000 })
  expect(await controlGeometry()).toEqual(desktopControlGeometry)
  await playground.getByRole('button', { name: 'Reset' }).click()
  await expect(playground.getByRole('status')).toBeEmpty()
  await expect(playground.getByText(/path length/)).toHaveCount(0)

  const rowGap = () => controlGroups.evaluateAll(([primary, secondary]) =>
    secondary.getBoundingClientRect().top - primary.getBoundingClientRect().top,
  )
  for (const width of [768, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await expect.poll(rowGap).toBe(0)
  }
  await page.setViewportSize({ width: 320, height: 844 })
  await expect.poll(rowGap).toBeGreaterThan(0)
})

test('lesson search and topic filtering narrow the library to real content', async ({ page }) => {
  await page.goto('./learn/')
  const search = page.getByRole('searchbox', { name: 'Search lessons' })
  await search.fill('caching')
  await expect(page.getByText('1 shown')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Caching' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Load Balancers and Horizontal Scaling' })).toHaveCount(0)

  await search.fill('')
  await page.getByRole('navigation', { name: 'Lesson topics' }).getByRole('link', { name: /^AI \/ ML/ }).click()
  await expect(page).toHaveURL(/\/learn\/topic\/ai-ml\/$/)
  await expect(page.getByText(/shown$/)).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What actually is Artificial Intelligence?' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Caching' })).toHaveCount(0)
})

test('practice resumes, completes, and updates library actions', async ({ page }) => {
  await page.goto('./practice/caching/')
  const answerIds = ['A', 'B', 'B', 'A', 'A', 'A']
  await page.getByRole('button', { name: /^A / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.locator('[data-learning-header]')).toContainText('1 / 6 reviewed')
  const navigator = page.getByRole('complementary', { name: 'Question-bank navigator' })
  await expect(navigator.getByRole('link', { name: /^Caching 1 of 6 · 1 correct · Continue$/ })).toBeVisible()
  await page.getByRole('button', { name: 'Next question' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'What is the usual cache-aside behavior after a miss?' })).toBeVisible()

  for (let index = 1; index < answerIds.length; index += 1) {
    await page.getByRole('button', { name: new RegExp(`^${answerIds[index]} `) }).click()
    await page.getByRole('button', { name: 'Check answer' }).click()
    await page.getByRole('button', { name: index === answerIds.length - 1 ? 'See results' : 'Next question' }).click()
  }
  await expect(page.getByRole('heading', { name: 'You finished this question bank.' })).toBeVisible()
  await expect(page.getByText('6 correct', { exact: true })).toBeVisible()

  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Practice', exact: true }).click()
  const cachingCard = page.getByRole('article').filter({ hasText: 'Caching' })
  await expect(cachingCard.getByRole('link', { name: 'Review again' })).toBeVisible()

  const loadBalancingCard = page.getByRole('article').filter({ hasText: 'Load balancing' })
  await loadBalancingCard.getByRole('link', { name: 'Start review' }).click()
  await page.getByRole('button', { name: /^B / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await page.getByRole('navigation', { name: 'Primary navigation' }).getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page.getByRole('article').filter({ hasText: 'Load balancing' }).getByRole('link', { name: 'Continue review' })).toBeVisible()
  await expect(page.getByText('1/7 attempted · 1 correct')).toBeVisible()
})

test('incorrect answers remain reviewable after quiz completion', async ({ page }) => {
  await page.goto('./practice/caching/')
  const answerIds = ['B', 'B', 'B', 'A', 'A', 'A']
  for (let index = 0; index < answerIds.length; index += 1) {
    await page.getByRole('button', { name: new RegExp(`^${answerIds[index]} `) }).click()
    await page.getByRole('button', { name: 'Check answer' }).press('Enter')
    if (index === 0) {
      await expect(page.getByRole('button', { name: 'Next question' })).toBeFocused()
      await expect(page.getByRole('button', { name: /^B The cache deletes/ })).toHaveAttribute('data-outcome', 'incorrect')
      await expect(page.getByRole('button', { name: /^A The value is served/ })).toHaveAttribute('data-outcome', 'correct')
    }
    await page.getByRole('button', { name: index === answerIds.length - 1 ? 'See results' : 'Next question' }).click()
  }
  await expect(page.getByRole('heading', { name: 'You finished this question bank.' })).toBeVisible()
  await expect(page.getByText('5 correct', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Review incorrect answers' }).click()
  await expect(page.getByText('Review 1 of 1', { exact: true })).toBeVisible()
  await expect(page.getByRole('img', { name: /^6 of 6 questions attempted · 5 correct · 1 incorrect/ })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What happens on a cache hit?' })).toBeVisible()
  await page.getByRole('button', { name: /^A / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await page.getByRole('button', { name: 'See results' }).click()
  await expect(page.getByText('6 correct', { exact: true })).toBeVisible()
})

test('the load-balancing learning journey connects topic, lesson, experiment, and practice', async ({ page }) => {
  await page.goto('./learn/topic/systems/')
  await expect(page).toHaveURL(/\/learn\/topic\/systems\/$/)
  await expect(page.getByRole('heading', { name: 'Systems', exact: true })).toBeVisible()
  await page.locator('.lesson-row').getByRole('link', { name: 'Load Balancers and Horizontal Scaling', exact: true }).click()
  await expect(page).toHaveURL(/\/learn\/020\/$/)
  await expect(page.getByRole('heading', { name: 'Load Balancers and Horizontal Scaling' })).toBeVisible()
  await page.getByRole('link', { name: 'Experiment', exact: true }).first().click()
  await expect(page).toHaveURL(/\/playground\/load-balancing\/$/)
  await expect(page.getByRole('navigation', { name: 'Load balancing module navigation' }).getByRole('link', { name: 'Learn', exact: true })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/learn\/020\/$/)
  await page.getByRole('navigation', { name: 'Load balancing module navigation' }).getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/load-balancing\/$/)
  await expect(page.getByRole('link', { name: 'Experiment', exact: true })).toBeVisible()
})

test('the caching learning journey connects article, simulator, and practice', async ({ page }) => {
  await page.goto('./learn/019/')
  await expect(page.getByRole('heading', { name: 'Caching', level: 1, exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Experiment', exact: true }).click()
  await expect(page).toHaveURL(/\/playground\/caching\/$/)
  await page.getByRole('combobox', { name: 'Workload' }).selectOption('manual')
  await requestCacheItem(page, 'A')
  await requestCacheItem(page, 'A')
  await expect(page.getByRole('status', { name: 'Operation outcome' })).toContainText('5 ms from the cache')
  await page.getByRole('navigation', { name: 'Caching module navigation' }).getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/caching\/$/)
  await expect(page.getByRole('heading', { name: 'What happens on a cache hit?' })).toBeVisible()
})

test('the BST module connects topic, article, visualizer, challenge, and practice', async ({ page }) => {
  await page.goto('./learn/topic/data-structures-algorithms/')
  await expect(page.getByRole('heading', { name: 'Data Structures & Algorithms', exact: true })).toBeVisible()
  await expect(page.locator('.lesson-row').getByRole('link', { name: 'Binary Search Trees: Ordering, Operations, and Tradeoffs', exact: true })).toBeVisible()
  await page.locator('.lesson-row').getByRole('link', { name: 'Binary Search Trees: Ordering, Operations, and Tradeoffs', exact: true }).click()
  await expect(page).toHaveURL(/\/learn\/binary-search-trees\/$/)
  await expect(page.getByRole('heading', { name: 'Binary Search Trees: Ordering, Operations, and Tradeoffs' })).toBeVisible()

  await page.getByRole('navigation', { name: 'Binary search trees module navigation' }).getByRole('link', { name: 'Experiment', exact: true }).click()
  await expect(page).toHaveURL(/\/playground\/binary-search-trees\/$/)
  await page.getByLabel('Operation', { exact: true }).selectOption('insert')
  await page.getByLabel('Value', { exact: true }).fill('not-a-number')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await expect(page.locator('.bst-validation')).toContainText('Enter a whole number')
  await page.getByLabel('Value', { exact: true }).fill('65')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await expect(page.getByRole('button', { name: 'Pause operation' })).toBeVisible()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  await page.getByRole('button', { name: 'Step' }).click()
  await expect(page.getByText(/65 is (greater|less) than|Insert 65/).first()).toBeVisible()

  await page.getByRole('tab', { name: 'Challenge' }).click()
  await page.getByRole('button', { name: 'Place 65 right of 60' }).click()
  await expect(page.getByRole('region', { name: 'Execution inspector' }).getByRole('status')).toContainText('Correct.')

  await page.getByRole('navigation', { name: 'Binary search trees module navigation' }).getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/binary-search-trees\/$/)
  await page.getByRole('button', { name: /^B / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Correct.' })).toContainText('Correct.')
  await page.reload()
  await expect(page.getByRole('img', { name: `1 of ${binarySearchTreeQuestions.length} questions attempted · 1 correct · 0 incorrect.` })).toBeVisible()
})

test('BST practice resumes at the new operations after the original bank was completed', async ({ page }) => {
  const newQuestionIndex = binarySearchTreeQuestions.findIndex(({ id }) => id === 'bst-level-order-fifo')
  const questionResults = Object.fromEntries(binarySearchTreeQuestions.slice(0, newQuestionIndex).map(({ id }, index) => [id, { attempted: true, correct: index > 0 }]))
  await page.addInitScript((legacyAnswers) => {
    const key = 'stackwise:binary-search-trees-progress'
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ questionResults: legacyAnswers, challengeComplete: true }))
  }, questionResults)

  await page.goto('./practice/binary-search-trees/')
  await expect(page.getByRole('heading', { name: /what is the level-order visit sequence/i })).toBeVisible()
  await page.getByRole('button', { name: /^A 50, 30, 70, 20, 40, 60, 80, 45$/ }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Correct.' })).toContainText('FIFO queue')

  await page.reload()
  await expect(page.getByRole('heading', { name: /which values are the minimum and maximum/i })).toBeVisible()
  await expect(page.getByRole('img', { name: `${newQuestionIndex + 1} of ${binarySearchTreeQuestions.length} questions attempted · ${newQuestionIndex} correct · 1 incorrect.` })).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('stackwise:binary-search-trees-progress') ?? '{}').challengeComplete)).toBe(true)
})

test('the AVL lesson connects to the shared visualizer and extends completed BST practice', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  const progressKey = 'stackwise:binary-search-trees-progress'
  const avlQuestions = binarySearchTreeQuestions.filter(({ lessonId }) => lessonId === 'avl-trees')
  const bstQuestions = binarySearchTreeQuestions.filter(({ lessonId }) => !lessonId)
  const legacyAnswers = Object.fromEntries(bstQuestions.map(({ id }, index) => [id, { attempted: true, correct: index > 0 }]))
  await page.addInitScript(({ key, answers }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ questionResults: answers, challengeComplete: true }))
  }, { key: progressKey, answers: legacyAnswers })

  await page.goto('./learn/')
  await page.getByRole('searchbox', { name: 'Search lessons' }).fill('AVL')
  await expect(page.getByRole('heading', { name: 'AVL Trees: How Rotations Keep Search Fast' })).toBeVisible()
  await page.goto('./learn/topic/data-structures-algorithms/')
  await page.locator('.lesson-row').getByRole('link', { name: 'Binary Search Trees: Ordering, Operations, and Tradeoffs', exact: true }).click()
  const navigation = page.getByRole('navigation', { name: 'Binary search trees module navigation' })
  await page.getByRole('link', { name: 'AVL lesson', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'AVL Trees', exact: true })).toBeVisible()
  await expect(navigation.getByRole('link', { name: 'Learn', exact: true })).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('link', { name: 'BST lesson', exact: true })).toBeVisible()
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/learning-platform\/learn\/avl-trees\/$/)
  const diagram = page.getByRole('img', { name: /Inserting 20 under 10 creates a left-right bend/ })
  await diagram.scrollIntoViewIfNeeded()
  await expect.poll(() => diagram.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)

  await navigation.getByRole('link', { name: 'Experiment', exact: true }).click()
  await expect(page).toHaveURL(/\/playground\/binary-search-trees\/\?tree=avl$/)
  await expect(page.getByLabel('Tree type')).toHaveValue('avl')
  await page.getByLabel('Preset').selectOption('lr')
  await page.getByLabel('Speed').selectOption('320')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await expect(page.locator('.bst-tree-status[aria-live]')).toHaveText('Inserted 20. Balanced with 2 rotations.')

  await navigation.getByRole('link', { name: 'Practice', exact: true }).click()
  await expect(page).toHaveURL(/\/practice\/binary-search-trees\/\?lesson=avl-trees$/)
  await expect(page.getByRole('heading', { name: avlQuestions[0].prompt })).toBeVisible()
  await expect(navigation.getByRole('link', { name: 'Learn', exact: true })).toHaveAttribute('href', /\/learn\/avl-trees\/$/)
  await expect(navigation.getByRole('link', { name: 'Experiment', exact: true })).toHaveAttribute('href', /\/playground\/binary-search-trees\/\?tree=avl$/)

  for (const [index, question] of avlQuestions.entries()) {
    await expect(page.getByRole('heading', { name: question.prompt })).toBeVisible()
    await page.getByRole('button', { name: new RegExp(`^${question.correctOptionId} `) }).click()
    await page.getByRole('button', { name: 'Check answer' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Correct.' })).toContainText(question.explanation)
    if (index === 0) await page.reload()
    else await page.getByRole('button', { name: index === avlQuestions.length - 1 ? 'See results' : 'Next question' }).click()
  }

  await expect(page.getByRole('heading', { name: 'You finished this question bank.' })).toBeVisible()
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), progressKey)
  expect(stored.challengeComplete).toBe(true)
  expect(stored.questionResults).toMatchObject(legacyAnswers)
  expect(Object.keys(stored.questionResults)).toHaveLength(binarySearchTreeQuestions.length)
})

test('visualizer and practice libraries remain usable on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./playground/')
  await expect(page.getByRole('heading', { name: 'Explore systems in motion.' })).toBeVisible()
  for (const title of ['Load balancing', 'Caching', 'Binary search trees']) {
    const card = page.getByRole('link', { name: `Open visualizer: ${title}`, exact: true })
    const diagram = card.locator('svg').first()
    await expect(diagram).toBeVisible()
    expect((await diagram.boundingBox())?.width).toBeGreaterThan(200)
    expect((await diagram.boundingBox())?.height).toBeGreaterThan(90)
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Open visualizer: Load balancing' }).locator('svg').first().click()
  await expect(page.getByRole('heading', { name: 'Load Balancing Simulator' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  await page.goto('./practice/')
  await expect(page.getByRole('heading', { name: 'Practice', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Start review' }).first().click()
  await expect(page.getByRole('heading', { name: 'What is the primary responsibility of a load balancer?' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
})

test('playground navigator searches, collapses, and persists across visualizers', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./playground/load-balancing/')
  await expect(page.getByRole('heading', { name: 'Visualizers' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Load balancing', exact: true })).toHaveAttribute('aria-current', 'page')

  await page.getByRole('button', { name: 'Collapse visualizer navigator' }).click()
  await expect(page.getByRole('button', { name: 'Expand visualizer navigator' })).toBeVisible()
  await page.goto('./playground/caching/')
  await expect(page.getByRole('button', { name: 'Expand visualizer navigator' })).toBeVisible()
  await page.getByRole('button', { name: 'Expand visualizer navigator' }).click()
  await page.getByRole('searchbox', { name: 'Search visualizers' }).fill('cache')
  await expect(page.getByRole('link', { name: 'Caching', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Load balancing', exact: true })).toHaveCount(0)
  await page.getByRole('link', { name: 'Caching', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Caching Simulator' })).toBeVisible()
})

test('mobile visualizer navigator manages drawer selection and dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./playground/load-balancing/')
  await page.getByRole('button', { name: 'Switch visualizer' }).click()
  const dialog = page.getByRole('dialog', { name: 'Choose a visualizer' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('searchbox', { name: 'Search visualizers' })).toBeFocused()
  await dialog.getByRole('searchbox', { name: 'Search visualizers' }).fill('caching')
  await dialog.getByRole('link', { name: 'Caching', exact: true }).click()
  await expect(page).toHaveURL(/\/playground\/caching\/$/)
  await page.getByRole('button', { name: 'Switch visualizer' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Choose a visualizer' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Switch visualizer' })).toBeFocused()
})

test('mobile question-bank navigator preserves focus and switches banks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./practice/caching/')
  await page.getByRole('button', { name: /Question bank Caching/ }).click()
  const dialog = page.getByRole('dialog', { name: 'Choose a question bank' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('searchbox', { name: 'Search question banks' })).toBeFocused()
  await dialog.getByRole('searchbox', { name: 'Search question banks' }).fill('load')
  await dialog.getByRole('link', { name: /^Load balancing/ }).click()
  await expect(page).toHaveURL(/\/practice\/load-balancing\/$/)
  await page.getByRole('button', { name: /Question bank Load balancing/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Choose a question bank' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Question bank Load balancing/ })).toBeFocused()
})

test('lesson navigation supports topic browsing, ordering, and long-article contents', async ({ page }) => {
  await page.goto('./learn/020/')
  await expect(page.getByRole('navigation', { name: 'Systems lesson navigation' })).toBeVisible()
  const explorer = page.getByRole('navigation', { name: 'Topic lessons' })
  await expect(explorer.getByRole('link', { name: 'Load Balancers and Horizontal Scaling' })).toHaveAttribute('aria-current', 'page')
  await explorer.getByRole('link', { name: /^Caching$/ }).click()
  await expect(page).toHaveURL(/\/learn\/019\/$/)
  await expect(page.getByRole('navigation', { name: 'Systems lesson navigation' }).getByRole('link').last()).toBeVisible()

  await page.goto('./learn/009/')
  await expect(page.getByRole('navigation', { name: 'Table of contents' })).toBeVisible()
  const firstHeading = await page.locator('.article-toc a').first().getAttribute('href')
  expect(firstHeading).toMatch(/^#.+/)
  await page.locator('.article-toc a').first().click()
  await expect(page.locator(firstHeading!)).toBeInViewport()

  await page.goto('./learn/001/')
  await expect(page.getByRole('navigation', { name: 'Table of contents' })).toHaveCount(0)
})

test('practice navigator switches banks without losing saved progress', async ({ page }) => {
  await page.goto('./practice/caching/')
  await page.getByRole('button', { name: /^A / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await page.getByRole('link', { name: /^Load balancing/ }).click()
  await expect(page).toHaveURL(/\/practice\/load-balancing\/$/)
  await page.getByRole('link', { name: /^Caching/ }).click()
  await expect(page).toHaveURL(/\/practice\/caching\/$/)
  await expect(page.getByRole('img', { name: '1 of 6 questions attempted · 1 correct · 0 incorrect.' })).toBeVisible()
})

test('lesson images fit the reading column and app copy stays readable', async ({ page }) => {
  await page.goto('./learn/')
  await expect(page.locator('.lesson-row img')).toHaveCount(0)
  for (const route of ['./learn/019/', './learn/020/']) {
    await page.goto(route)
    const article = page.locator('article')
    const illustration = article.locator('[data-lesson-illustration]')
    await expect(illustration).toBeVisible()
    const articleBounds = (await article.boundingBox())!
    const imageBounds = (await illustration.boundingBox())!
    expect(imageBounds.x).toBeGreaterThanOrEqual(articleBounds.x - 1)
    expect(imageBounds.x + imageBounds.width).toBeLessThanOrEqual(articleBounds.x + articleBounds.width + 1)
  }

  await page.goto('./practice/load-balancing/')
  const choice = page.locator('[data-assessment] button[aria-pressed]').first()
  const answerSize = await choice.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
  const titleSize = await page.getByRole('heading', { level: 1 }).evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
  expect(answerSize).toBeGreaterThanOrEqual(14)
  expect(answerSize).toBeLessThanOrEqual(18)
  expect(titleSize).toBeLessThanOrEqual(36)
  expect((await choice.boundingBox())?.height).toBeGreaterThanOrEqual(44)
})

test('implemented routes do not emit console or asset errors', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error' && !/due to access control checks/i.test(message.text())) errors.push(message.text())
  })
  page.on('pageerror', (error) => { if (!/due to access control checks/i.test(error.message)) errors.push(error.message) })
  page.on('response', (response) => {
    const request = response.request()
    const assetTypes = new Set(['document', 'script', 'stylesheet', 'image', 'font'])
    if (response.status() >= 400 && assetTypes.has(request.resourceType())) errors.push(`${response.status()} ${request.url()}`)
  })
  page.on('requestfailed', (request) => {
    const failure = request.failure()?.errorText ?? ''
    const expectedStaticNavigation = request.method() === 'HEAD' || request.resourceType() === 'fetch' || request.resourceType() === 'xhr' || /ABORTED|CANCELLED|ACCESS CONTROL CHECKS/i.test(failure)
    if (!expectedStaticNavigation) errors.push(`${request.method()} ${request.url()} failed: ${failure}`)
  })

  for (const route of ['./', './learn/', './learn/topic/systems/', './learn/020/', './playground/', './playground/load-balancing/', './playground/caching/', './practice/', './practice/load-balancing/', './practice/caching/']) {
    await page.goto(route)
    await expect(page.locator('h1')).toBeVisible()
  }

  expect(errors).toEqual([])
})

test('metadata and discovery endpoints preserve the deployment base path', async ({ page, request }) => {
  const sitemap = await request.get('./sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain('/learn/020/')

  const robots = await request.get('./robots.txt')
  expect(robots.ok()).toBe(true)
  expect(await robots.text()).toContain('Sitemap:')

  await page.goto('./learn/020/')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/learn\/020\/$/)
  await expect(page.locator('meta[name="application-name"]')).toHaveAttribute('content', 'stkwise')
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', /\/icon\.svg(?:\?.*)?$/)
  const icon = await request.get('./icon.svg')
  expect(icon.ok()).toBe(true)
  expect(await icon.text()).toContain('<svg')
})

test('reduced motion keeps pathfinding immediate and question focus usable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  const playground = page.locator('#playground')
  await playground.getByRole('button', { name: 'Run BFS' }).click()
  await expect(playground.getByText(/Found a path through/)).toBeVisible()
  await playground.getByRole('button', { name: 'Run BFS' }).click()
  await expect(playground.getByText(/Found a path through/)).toBeVisible()

  await page.goto('./practice/load-balancing/')
  await page.getByRole('button', { name: /^B / }).click()
  await page.getByRole('button', { name: 'Check answer' }).click()
  await page.getByRole('button', { name: 'Next question' }).click()
  await expect(page.locator('#practice-title')).toBeFocused()
})

for (const width of [390, 1280]) {
  test(`articles, images, themes and direct routes work at the deployment base path · ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['./', './learn/', './learn/010/', './learn/019/', './learn/020/', './playground/', './playground/load-balancing/', './playground/caching/', './practice/', './practice/load-balancing/', './practice/caching/']) {
      const response = await page.goto(route)
      expect(response?.status()).toBe(200)
      await expect(page.locator('h1')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await page.locator('img').evaluateAll(async (images) => {
        await Promise.all(images.map((element) => { const image = element as HTMLImageElement; image.loading = 'eager'; return image.decode() }))
      })
      for (const image of await page.locator('img').all()) {
        expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
      }
      const toggle = page.getByRole('button', { name: 'Toggle color theme' })
      if (/^\.\/learn\/\d/.test(route)) await toggle.click()
      else await expect(toggle).toHaveCount(0)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
}

test('every preserved article renders with working images', async ({ page }) => {
  for (const id of articleIds) {
    const response = await page.goto(`./learn/${id}/`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('article h1')).toBeVisible()
    await expect(page.locator('article > .prose-content')).not.toBeEmpty()
    await page.locator('img').evaluateAll(async (images) => {
      await Promise.all(images.map((element) => (element as HTMLImageElement).decode()))
    })
  }
})
