import { expect, test } from '@playwright/test'

const avl = './learn/avl-trees/'

test('lesson rails use the same curriculum order as continuation and link the shared breadcrumb', async ({ page }) => {
  await page.goto(avl)
  const rail = page.getByRole('navigation', { name: 'Topic lessons' })
  await expect(rail.locator('[aria-current="page"]')).toHaveAttribute('href', /\/learn\/avl-trees\/$/)
  await expect(rail.getByRole('link', { name: 'Systems', exact: true })).toHaveCount(0)
  const ordered = await rail.locator('ol a').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))
  expect(ordered).toHaveLength(2)
  expect(ordered[0]).toMatch(/binary-search-trees\/$/)
  const continuation = page.getByRole('navigation', { name: 'Data Structures & Algorithms lesson navigation' })
  await expect(continuation.getByRole('link', { name: /Previous lesson/ })).toHaveJSProperty('href', ordered[0])
  await expect(continuation.getByRole('link', { name: /End of topic/ })).toHaveAttribute('href', /\/learn\/topic\/data-structures-algorithms\/$/)
  const articleHeading = page.getByRole('heading', { name: 'AVL Trees', exact: true })
  await expect(articleHeading).toBeVisible()
  await page.locator('[data-learning-header]').getByRole('link', { name: 'Data Structures & Algorithms' }).press('Enter')
  await expect(page).toHaveURL(/\/learn\/topic\/data-structures-algorithms\/$/)
  const catalog = page.getByRole('region', { name: 'Lessons', exact: true })
  expect(await catalog.locator('.lesson-row a').evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href))).toEqual(ordered)
  await page.goBack()
  await expect(articleHeading).toBeVisible()

  await page.goto('./learn/topic/security/')
  await page.locator('.lesson-row').getByRole('link', { name: /Authentication vs. Authorization/ }).click()
  const singleLesson = page.getByRole('navigation', { name: 'Security lesson navigation' })
  await expect(singleLesson.getByRole('link')).toHaveCount(1)
  await expect(singleLesson.getByRole('link', { name: /Topic overview/ })).toHaveAttribute('href', /\/learn\/topic\/security\/$/)
})

test('the caching contents tracks scrolling and preserves real anchor history', async ({ page }) => {
  await page.goto('./learn/019/')
  const toc = page.getByRole('navigation', { name: 'Table of contents' })
  const link = (name: string) => toc.getByRole('link', { name })
  await expect(link('What Is a Cache?')).toHaveAttribute('aria-current', 'location')
  await page.locator('#cache-freshness').evaluate((heading) => heading.scrollIntoView({ block: 'start' }))
  await expect(link('Cache Freshness')).toHaveAttribute('aria-current', 'location')
  await link('Cache-Aside Reads').press('Enter')
  await expect(page).toHaveURL(/#cache-aside-reads$/)
  await expect(link('Cache-Aside Reads')).toHaveAttribute('aria-current', 'location')
  await page.goBack()
  await expect(page).toHaveURL(/\/learn\/019\/$/)
  await page.goForward()
  await expect(page).toHaveURL(/#cache-aside-reads$/)
})

test('a short lesson still provides a working table of contents', async ({ page }) => {
  await page.goto('./learn/014/')
  const contents = page.getByRole('navigation', { name: 'Table of contents' })
  await expect(contents.getByRole('link')).toHaveCount(2)
  await contents.getByRole('link', { name: 'REST as a Convention' }).click()
  await expect(page).toHaveURL(/#rest-as-a-convention$/)
  await expect(page.locator('#rest-as-a-convention')).toBeInViewport()
})

test('AVL rotation supports keyboard steps, reset, and on-demand playback with reduced motion', async ({ page }) => {
  await page.clock.install()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(avl)
  const figure = page.getByTestId('avl-rotation-example')
  const status = figure.getByRole('status')
  await expect(figure).toHaveAttribute('data-frame', 'before-rotation')
  const ids = await figure.locator('[data-node-id]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-node-id')))
  await page.clock.runFor(3000)
  await expect(figure).toHaveAttribute('data-step', '1')
  await figure.getByRole('button', { name: 'Next step' }).press('Enter')
  await expect(status).toContainText('Rotate left.')
  expect(await figure.locator('[data-node-value="20"]').evaluate((node) => Number.parseFloat(getComputedStyle(node).transitionDuration))).toBeLessThan(0.001)
  expect(await figure.locator('[data-node-id]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-node-id')))).toEqual(ids)
  await figure.getByRole('button', { name: 'Previous step' }).press('Enter')
  await expect(status).toContainText('balance −2')
  await figure.getByRole('button', { name: 'Play' }).click()
  await page.clock.runFor(1050)
  await figure.getByRole('button', { name: 'Pause' }).click()
  await page.clock.runFor(1500)
  await expect(figure).toHaveAttribute('data-step', '2')
  await figure.getByRole('button', { name: 'Play' }).click()
  await page.clock.runFor(1050)
  await expect(status).toContainText('20 is the root')
  await expect(figure.getByRole('button', { name: 'Replay' })).toBeVisible()
  await figure.getByRole('button', { name: 'Reset' }).click()
  await expect(figure).toHaveAttribute('data-frame', 'before-rotation')
})

test('compact lesson progress keeps correctness and existing practice state', async ({ page }) => {
  await page.goto('./learn/019/#check-your-understanding')
  const quiz = page.getByRole('region', { name: 'Check your understanding' })
  await quiz.getByRole('button', { name: /^B The cache deletes/ }).press('Enter')
  await quiz.getByRole('button', { name: 'Check answer' }).press('Enter')
  await expect(quiz.getByRole('img', { name: /1 of 6 questions attempted · 0 correct · 1 incorrect/ })).toBeVisible()
  await expect(quiz.locator('[data-tone="incorrect"]')).toHaveCount(1)
  await page.reload()
  await expect(quiz.getByRole('img', { name: /1 of 6 questions attempted · 0 correct · 1 incorrect/ })).toBeVisible()
  await quiz.getByRole('link', { name: 'Continue in Practice' }).click()
  await expect(page).toHaveURL(/\/practice\/caching\/$/)
  await expect(page.getByRole('img', { name: '1 of 6 questions attempted · 0 correct · 1 incorrect.' })).toBeVisible()
})

for (const theme of ['light', 'dark'] as const) {
  test(`Learn geometry and navigation stay usable from 320 to 1920 px in ${theme}`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
    for (const width of [320, 390, 700, 701, 768, 1024, 1100, 1101, 1440, 1920]) {
      await page.setViewportSize({ width, height: 880 })
      await page.goto(avl)
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
      const topic = page.getByRole('navigation', { name: 'Topic lessons' })
      const toc = page.getByRole('navigation', { name: 'Table of contents' })
      if (width <= 700) {
        const toggle = page.getByRole('button', { name: 'Topic lessons' })
        await expect(topic).toBeHidden()
        await toggle.press('Enter')
        await expect(topic).toBeVisible()
        await page.getByRole('button', { name: 'Contents' }).press('Enter')
        await expect(toggle).toHaveAttribute('aria-expanded', 'false')
      }
      if (width > 700 && width <= 1100) {
        const contents = page.getByRole('button', { name: 'Contents', exact: true })
        const heading = page.getByRole('heading', { level: 1 })
        await expect(topic).toBeVisible()
        await expect(page.getByRole('button', { name: 'Topic lessons' })).toBeHidden()
        await expect(contents).toHaveAttribute('aria-expanded', 'false')
        await expect(toc).toBeHidden()
        await expect(heading).toBeInViewport()
        const articleY = (await heading.boundingBox())!.y

        await contents.press('Enter')
        await expect(contents).toHaveAttribute('aria-expanded', 'true')
        await expect(toc).toBeVisible()
        expect((await heading.boundingBox())!.y).toBe(articleY)
        const firstLink = toc.getByRole('link').first()
        await expect(firstLink).toBeFocused()
        await page.keyboard.press('Escape')
        await expect(contents).toBeFocused()
        await expect(toc).toBeHidden()

        await contents.press('Enter')
        const anchor = await firstLink.getAttribute('href')
        await firstLink.press('Enter')
        await expect.poll(() => new URL(page.url()).hash).toBe(anchor)
        await expect(toc).toBeHidden()
        await contents.press('Enter')
        await expect(firstLink).toHaveAttribute('aria-current', 'location')
      } else if (width > 1100) {
        await expect(page.getByRole('button', { name: 'Contents' })).toBeHidden()
        const heading = page.getByRole('heading', { level: 1 })
        expect((await toc.boundingBox())!.x).toBeGreaterThan((await heading.boundingBox())!.x)
      }
      await expect(toc).toBeVisible()
      const figure = page.getByTestId('avl-rotation-example')
      const bounds = (await figure.boundingBox())!
      const controls = await figure.getByRole('button').all()
      for (const control of controls) {
        const box = (await control.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(bounds.x - 1)
        expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1)
      }
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width)
    }
  })
}

test('a short desktop viewport can reach the last link in its sticky topic rail', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 320 })
  await page.goto('./learn/019/')
  await page.evaluate(() => window.scrollTo(0, 490))
  const topic = page.getByRole('navigation', { name: 'Topic lessons' })
  const last = topic.locator('ol a').last()
  await expect(last).toBeVisible()
  const bounds = await last.evaluate((link) => {
    const rail = link.closest('aside')!
    rail.scrollTop = rail.scrollHeight
    return { bottom: link.getBoundingClientRect().bottom, height: window.innerHeight }
  })
  expect(bounds.bottom).toBeLessThanOrEqual(bounds.height)
})

test('compact progress has an outlined current segment and readable pending segments in both themes', async ({ page }) => {
  await page.goto('./learn/019/#check-your-understanding')
  const quiz = page.getByRole('region', { name: 'Check your understanding' })
  await quiz.getByRole('button', { name: /^A / }).click()
  await quiz.getByRole('button', { name: 'Check answer' }).click()
  const progress = quiz.getByRole('img', { name: /1 of 6 questions attempted · 1 correct/ })
  // The result and the current position are independent while feedback is open.
  const current = progress.locator('[data-tone="correct"][data-current="true"]')
  await expect(current).toHaveCount(1)
  for (const theme of ['light', 'dark']) {
    await page.getByRole('button', { name: 'Toggle color theme' }).click()
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
    await expect(current).toHaveCSS('outline-style', 'solid')
    const contrast = await progress.locator('span:not([data-tone]):not([data-current])').first().evaluate((segment) => {
      const luminance = (rgb: string) => {
        const [r, g, b] = rgb.match(/\d+/g)!.slice(0, 3).map((value) => {
          const channel = Number(value) / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const segmentLuminance = luminance(getComputedStyle(segment).backgroundColor)
      const pageLuminance = luminance(getComputedStyle(document.body).backgroundColor)
      return (Math.max(segmentLuminance, pageLuminance) + 0.05) / (Math.min(segmentLuminance, pageLuminance) + 0.05)
    })
    expect(contrast).toBeGreaterThanOrEqual(3)
  }
})

test('lesson citations stay out of Learn and the former experiment anchor works', async ({ page }) => {
  await page.goto(avl)
  await expect(page.locator('#sources')).toHaveCount(0)
  await expect(page.getByText('References and attribution')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /MIT 6.006/ })).toHaveCount(0)
  await page.goto(avl + '#try-it-in-stackwise')
  await expect(page.locator('#try-it-in-stackwise')).toHaveCount(1)
})

test('AVL deletion cases step independently and the lesson fits narrow screens', async ({ page }) => {
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    await page.goto(avl)
    await expect(page.getByText('Learning goal')).toHaveCount(0)
    expect(await page.locator('article pre').evaluateAll((blocks) => blocks.every((block) => block.scrollWidth <= block.clientWidth))).toBe(true)
    await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width)
  }
  const selector = page.getByTestId('avl-deletion-selector')
  await selector.getByRole('button', { name: 'Next step' }).click()
  await expect(selector.getByRole('status')).toContainText('heavy child 20 is 0')
  await selector.getByRole('tab', { name: 'Multiple rotations' }).click()
  await expect(selector.getByTestId('avl-trace-delete-multiple')).toHaveAttribute('data-step', '1')
  for (let step = 0; step < 3; step += 1) await selector.getByRole('button', { name: 'Next step' }).click()
  await expect(selector.getByRole('status')).toContainText('Every node is balanced.')
})

for (const lesson of ['binary-search-trees', 'avl-trees']) {
  test(`${lesson} has no overflow or promotional links at narrow widths`, async ({ page }) => {
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(`./learn/${lesson}/`)
      await expect(page.locator('html')).toHaveJSProperty('scrollWidth', width)
      expect(await page.locator('article :is(pre, table, figure)').evaluateAll((blocks) =>
        blocks.filter((block) => block.scrollWidth > block.clientWidth + 1).map((block) => block.textContent?.slice(0, 40)))).toEqual([])
    }
    await expect(page.locator('article img')).toHaveCount(0)
    await expect(page.locator('article .prose-content a[href*="playground"], article .prose-content a[href*="practice"]')).toHaveCount(0)
  })
}
