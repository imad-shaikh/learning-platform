import { expect, test } from '@playwright/test'
import { cachingQuestions } from '../content/questions/caching'

const caching = 'Caching in System Design: When and Why It Helps'
const loadBalancing = 'Load Balancers and Horizontal Scaling'

test('Learn searches across closed folders and restores the browse entry from a lesson', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('./learn/topic/ai-ml/')
  const explorer = page.getByRole('navigation', { name: 'Lesson topics' })
  await explorer.getByRole('button', { name: 'Expand Systems lessons' }).click()
  await explorer.getByRole('button', { name: 'Collapse Systems lessons' }).click()
  await page.getByRole('searchbox', { name: 'Search lessons' }).fill('caching')
  await expect(page).toHaveURL(/\/learn\/topic\/ai-ml\/\?q=caching$/)
  await expect(explorer.getByRole('button', { name: 'Expand Systems lessons' })).toBeVisible()
  await expect(page.locator('.lesson-row')).toHaveCount(1)
  await page.locator('.lesson-row').getByRole('link', { name: caching }).click()
  await expect(page).toHaveURL(/\/learn\/019\/$/)
  const topicRail = page.getByRole('navigation', { name: 'Topic lessons' })
  await expect(topicRail.getByRole('link', { name: caching })).toHaveAttribute('aria-current', 'page')
  await page.goBack()
  await expect(page.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('caching')
  await expect(explorer.getByRole('button', { name: 'Expand Systems lessons' })).toBeVisible()
  await page.goForward()
  await topicRail.getByRole('link', { name: /Back to search results/ }).click()
  await expect(page.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('caching')
  await explorer.getByRole('link', { name: /^AI \/ ML/ }).click()
  await expect(page.getByRole('searchbox', { name: 'Search lessons' })).toHaveValue('')
})

test('mobile topic disclosure highlights a multi-topic lesson under its browse topic', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./learn/')
  const explorer = page.getByRole('navigation', { name: 'Lesson topics' })
  let disclosure = page.getByRole('button', { name: 'Browse topics' })
  await expect(disclosure).toHaveAttribute('aria-expanded', 'false')
  await disclosure.focus()
  await page.keyboard.press('Enter')
  await explorer.getByRole('link', { name: /^Networking \d+$/ }).click()
  await expect(page).toHaveURL(/\/learn\/topic\/networking\/$/)
  await page.locator('.lesson-row').getByRole('link', { name: loadBalancing, exact: true }).click()
  await expect(page).toHaveURL(/\/learn\/020\/$/)
  disclosure = page.getByRole('button', { name: 'Topic lessons' })
  await disclosure.click()
  const topicRail = page.getByRole('navigation', { name: 'Topic lessons' })
  await expect(topicRail.getByRole('link', { name: loadBalancing })).toHaveAttribute('aria-current', 'page')
  await expect(topicRail.getByRole('link', { name: 'Networking', exact: true })).toHaveAttribute('href', /\/learn\/topic\/networking\/$/)
  await expect(topicRail.getByRole('link', { name: 'Systems', exact: true })).toHaveCount(0)
  await expect(page.locator('html')).toHaveJSProperty('scrollWidth', 390)
})

test('Practice groups banks and resumes only saved attempts from the current bank', async ({ page }) => {
  await page.addInitScript((questionId) => {
    localStorage.setItem('stackwise:caching-progress', JSON.stringify({
      questionResults: {
        [questionId]: { attempted: true, correct: false },
        retiredQuestion: { attempted: true, correct: true },
      },
      challengeComplete: false,
    }))
  }, cachingQuestions[0].id)
  await page.goto('./practice/')
  const cachingBank = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Caching', exact: true }) })
  await expect(cachingBank.getByRole('progressbar')).toHaveJSProperty('value', 1)
  await expect(cachingBank.getByText('1/6 attempted · 0 correct')).toBeVisible()
  const systems = page.locator('summary').filter({ hasText: 'Systems' })
  await systems.focus()
  await page.keyboard.press('Enter')
  await expect(cachingBank).toBeHidden()
  await systems.click()
  await expect(cachingBank.getByRole('link', { name: 'Continue review' })).toBeVisible()
  await page.getByRole('link', { name: 'Resume practice' }).click()
  await expect(page).toHaveURL(/\/practice\/caching\/$/)
  await expect(page.getByRole('heading', { name: cachingQuestions[1].prompt })).toBeVisible()
  const navigator = page.getByRole('complementary', { name: 'Question-bank navigator' })
  await expect(navigator.getByRole('link', { name: /^Caching/ })).toHaveAttribute('aria-current', 'page')
})
