import { expect, test, type Locator, type Page } from '@playwright/test'

const modes = ['Learn', 'Experiment', 'Practice'] as const
type Mode = typeof modes[number]

const cachingRoutes = {
  Learn: './learn/019/',
  Experiment: './playground/caching/',
  Practice: './practice/caching/',
} satisfies Record<Mode, string>

const header = (page: Page) => page.locator('[data-learning-header]')
const cachingName = 'Caching module navigation'
const modeLink = (navigation: Locator, mode: Mode) => navigation.getByRole('link', { name: mode, exact: true })
const bstLesson = '/learn/binary-search-trees/'
const tolerance = 1

function routePath(route: string) {
  return route.slice(1)
}

async function expectModeHeader(page: Page, name: string | RegExp, concept: string | RegExp, active: Mode) {
  const wrapper = header(page)
  await expect(wrapper).toHaveCount(1)
  await expect(wrapper.getByRole('banner').getByRole('navigation', { name: 'Primary navigation', exact: true })).toBeVisible()
  await expect(wrapper.locator('[data-concept-title]')).toBeVisible()
  await expect(wrapper.locator('[data-concept-title]')).toHaveText(concept)

  const navigation = wrapper.getByRole('navigation', { name, exact: true })
  await expect(navigation).toBeVisible()
  await expect(navigation.getByRole('link', { includeHidden: true })).toHaveText([...modes])
  await expect(navigation.locator('[aria-current]:not([aria-current="false"])')).toHaveCount(1)
  for (const mode of modes) {
    const link = modeLink(navigation, mode)
    await expect(link).toBeVisible()
    if (mode === active) await expect(link).toHaveAttribute('aria-current', 'page')
  }
  return navigation
}

async function expectCachingHeader(page: Page, active: Mode) {
  await expect(page).toHaveURL(new RegExp(routePath(cachingRoutes[active]) + '$'))
  const navigation = await expectModeHeader(page, cachingName, 'Caching', active)
  for (const mode of modes) {
    await expect(modeLink(navigation, mode)).toHaveAttribute('href', new RegExp(routePath(cachingRoutes[mode]) + '$'))
  }
  return navigation
}

async function setNavigatorExpanded(page: Page, mode: Mode, width: number, expanded: boolean) {
  if (mode === 'Learn' && width <= 700) {
    const toggle = page.getByRole('button', { name: 'Topic lessons', exact: true })
    if (await toggle.getAttribute('aria-expanded') !== String(expanded)) await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', String(expanded))
  } else if (mode !== 'Learn' && width <= 720) {
    const trigger = page.getByRole('button', { name: mode === 'Experiment' ? 'Switch visualizer' : 'Question bank Caching', exact: true })
    const drawer = page.getByRole('dialog', { name: mode === 'Experiment' ? 'Choose a visualizer' : 'Choose a question bank', exact: true })
    if (expanded) await trigger.click()
    else await drawer.getByRole('button', { name: 'Close navigator', exact: true }).click()
    await expect(trigger).toHaveAttribute('aria-expanded', String(expanded))
    if (expanded) await expect(drawer).toBeVisible()
    else await expect(drawer).toBeHidden()
  } else if (mode === 'Learn') {
    await expect(page.getByRole('navigation', { name: 'Topic lessons' })).toBeVisible()
  } else {
    const target = { Experiment: 'visualizer navigator', Practice: 'practice navigator' }[mode]
    const state = page.getByRole('button', { name: `${expanded ? 'Collapse' : 'Expand'} ${target}`, exact: true })
    const opposite = page.getByRole('button', { name: `${expanded ? 'Expand' : 'Collapse'} ${target}`, exact: true })
    await expect(state.or(opposite)).toBeVisible()
    if (await opposite.isVisible()) await opposite.click()
    await expect(state).toHaveAttribute('aria-expanded', String(expanded))
  }
}

async function scrollTo(page: Page, top: number) {
  await expect.poll(() => page.evaluate(async (target) => {
    window.scrollTo({ top: target, left: 0, behavior: 'instant' })
    await new Promise(requestAnimationFrame)
    return Math.abs(window.scrollY - target)
  }, top), { message: `Document can scroll to ${top} CSS px` }).toBeLessThanOrEqual(tolerance)
}

async function measureNavigation(navigation: Locator) {
  return navigation.evaluate((nav) => {
    const wrapper = nav.closest('[data-learning-header]')!
    const links = Array.from(nav.querySelectorAll('a[href], [role="link"]'))
    const rect = (element: Element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect()
      return { left, top, right, bottom }
    }
    return {
      width: document.documentElement.clientWidth,
      height: document.documentElement.clientHeight,
      documentWidth: document.documentElement.scrollWidth,
      overflow: [wrapper, nav].map((node) => node.scrollWidth - node.clientWidth),
      boxes: [wrapper, nav, ...links].map(rect),
      linksHit: links.map((link) => {
        const { left, top, right, bottom } = link.getBoundingClientRect()
        return link.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2))
      }),
    }
  })
}

type Box = Awaited<ReturnType<typeof measureNavigation>>['boxes'][number]
const boxNames = ['header wrapper', 'mode navigation', ...modes]

function expectSameGeometry(actual: Box[], expected: Box[], label: string, start = 0) {
  expect(actual).toHaveLength(expected.length)
  for (const [index, rect] of actual.entries()) {
    for (const edge of ['left', 'top', 'right', 'bottom'] as const) {
      expect(Math.abs(rect[edge] - expected[index][edge]), `${label} · ${boxNames[index + start]}.${edge}`).toBeLessThanOrEqual(tolerance)
    }
  }
}

async function expectNavigationFits(navigation: Locator, label: string, hitTest = true) {
  const { boxes, width, height, documentWidth, overflow, linksHit } = await measureNavigation(navigation)
  expect(boxes, label).toHaveLength(boxNames.length)
  expect(documentWidth - width, `${label} · horizontal page overflow`).toBeLessThanOrEqual(tolerance)
  for (const amount of overflow) expect(amount, `${label} · horizontal header overflow`).toBeLessThanOrEqual(tolerance)
  for (const [index, box] of boxes.entries()) {
    const name = `${label} · ${boxNames[index]}`
    expect(box.left, name).toBeGreaterThanOrEqual(-tolerance)
    expect(box.right, name).toBeLessThanOrEqual(width + tolerance)
    expect(box.right - box.left, name).toBeGreaterThan(0)
    expect(box.bottom - box.top, name).toBeGreaterThan(0)
    if (index > 0) {
      expect(box.top, name).toBeGreaterThanOrEqual(-tolerance)
      expect(box.bottom, name).toBeLessThanOrEqual(height + tolerance)
    }
  }
  // The existing mobile drawers are modal and can intentionally cover the header.
  if (hitTest) expect(linksHit, `${label} · unobscured mode links`).toEqual([true, true, true])
  return boxes
}

for (const width of [1280, 768, 390, 320]) {
  for (const theme of ['light', 'dark'] as const) {
    test(`Caching header geometry · ${width}px · ${theme}`, async ({ page }) => {
      // Leave both sticky scroll positions reachable on the compact Practice workspace.
      await page.setViewportSize({ width, height: width >= 768 ? 440 : 520 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((value) => localStorage.setItem('stackwise-reading-theme', value), theme)
      const baselines = new Map<string, Box[]>()

      for (const active of modes) {
        await test.step(active, async () => {
          await page.goto(cachingRoutes[active])
          await expect(page.locator('html')).toHaveCSS('color-scheme', active === 'Learn' ? theme : 'dark')
          const navigation = await expectCachingHeader(page, active)
          await page.evaluate(() => document.fonts.ready.then(() => undefined))

          async function compareAt(top: number, expanded: boolean) {
            const state = `${expanded ? 'expanded' : 'collapsed'} at scrollY=${top}`
            await scrollTo(page, top)
            const boxes = await expectNavigationFits(navigation, `${active} · ${state}`, !(expanded && width <= 720 && active !== 'Learn'))
            const baseline = baselines.get(state)
            if (baseline) expectSameGeometry(boxes, baseline, `${active} vs Learn · ${state}`)
            else baselines.set(state, boxes)
            return boxes
          }

          await setNavigatorExpanded(page, active, width, true)
          const expanded = await compareAt(0, true)
          await setNavigatorExpanded(page, active, width, false)
          const collapsed = await compareAt(0, false)
          expectSameGeometry(collapsed, expanded, `${active} · header after closing the navigator`)

          const first = await compareAt(160, false)
          const next = await compareAt(192, false)
          expectSameGeometry(next.slice(1), first.slice(1), `${active} · sticky navigation while scrolling`, 1)
        })
      }
    })
  }
}

test('Caching mode links follow keyboard order and restore the active mode through browser history', async ({ page, browserName }) => {
  const tab = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
  await page.goto(cachingRoutes.Learn)
  let navigation = await expectCachingHeader(page, 'Learn')
  await modeLink(navigation, 'Learn').focus()
  await page.keyboard.press(tab)
  await expect(modeLink(navigation, 'Experiment')).toBeFocused()
  await page.keyboard.press(tab)
  await expect(modeLink(navigation, 'Practice')).toBeFocused()
  await page.keyboard.press(`Shift+${tab}`)
  await expect(modeLink(navigation, 'Experiment')).toBeFocused()
  await page.keyboard.press('Enter')

  navigation = await expectCachingHeader(page, 'Experiment')
  await page.reload()
  await expectCachingHeader(page, 'Experiment')
  await modeLink(navigation, 'Practice').click()
  await expectCachingHeader(page, 'Practice')
  await page.goBack()
  await expectCachingHeader(page, 'Experiment')
  await page.goForward()
  await expectCachingHeader(page, 'Practice')
})

async function expectAnchorClearance(page: Page, fragment: string) {
  const heading = page.locator(fragment)
  await expect(page).toHaveURL((url) => url.hash === fragment)
  await expect(heading).toBeInViewport({ ratio: 1 })
  await expect.poll(async () => {
    const [target, wrapper] = await Promise.all([heading.boundingBox(), header(page).boundingBox()])
    return target && wrapper ? target.y - (wrapper.y + wrapper.height) : -Infinity
  }, { message: 'The anchored heading clears the learning header' }).toBeGreaterThanOrEqual(-tolerance)
}

test.describe('Mobile anchor clearance', () => {
  test.use({ viewport: { width: 320, height: 720 } })
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('Caching fragment clears the header on direct entry and survives reload', async ({ page, browserName }) => {
    const fragment = '#cache-aside-reads'
    await page.goto(cachingRoutes.Learn + fragment)
    await expectModeHeader(page, cachingName, 'Caching', 'Learn')
    await expectAnchorClearance(page, fragment)
    await page.reload()
    await expect(page).toHaveURL(/\/learn\/019\/#cache-aside-reads$/)
    await expectModeHeader(page, cachingName, 'Caching', 'Learn')
    // macOS WebKit reloads the fragment URL but can reset the restored scroll position.
    if (browserName !== 'webkit' || process.platform !== 'darwin') await expectAnchorClearance(page, fragment)
  })

  test('BST table of contents scrolls its target clear of the header', async ({ page }) => {
    await page.goto('.' + bstLesson)
    await page.getByRole('button', { name: 'Contents', exact: true }).click()
    const section = page.getByRole('navigation', { name: 'Table of contents' })
      .getByRole('link', { name: 'Time Complexity', exact: true })
    await section.click()
    await expectAnchorClearance(page, '#time-complexity')
  })
})

const treePath = '/playground/binary-search-trees/'
const avlLesson = '/learn/avl-trees/'
const bstTitle = /^Binary Search Trees$/i
const bstNavigation = /^Binary Search Trees module navigation$/i

async function expectTreeHeader(page: Page, tree: 'bst' | 'avl', mode: 'Learn' | 'Experiment') {
  const avl = tree === 'avl'
  const navigation = await expectModeHeader(page, bstNavigation, avl ? 'AVL Trees' : bstTitle, mode)
  const companionName = avl ? 'BST lesson' : 'AVL lesson'
  const companion = header(page).getByRole('link', { name: companionName, exact: true })
  await expect(companion).toBeVisible()
  await expect(navigation.getByRole('link', { name: companionName, exact: true, includeHidden: true })).toHaveCount(0)
  await expect(companion).toHaveAttribute('href', new RegExp((avl ? bstLesson : avlLesson) + '$'))
  await expect(modeLink(navigation, 'Learn')).toHaveAttribute('href', new RegExp((avl ? avlLesson : bstLesson) + '$'))
  await expect(modeLink(navigation, 'Experiment')).toHaveAttribute('href', new RegExp(treePath + (avl ? '\\?tree=avl' : '') + '$'))
  await expect(modeLink(navigation, 'Practice')).toHaveAttribute('href', avl ? /\/practice\/binary-search-trees\/\?lesson=avl-trees$/ : /\/practice\/binary-search-trees\/$/)
  await expectNavigationFits(navigation, `${tree} · ${mode}`)
  return navigation
}

test('A long concept title truncates without moving the mode links at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('.' + bstLesson)
  const navigation = await expectTreeHeader(page, 'bst', 'Learn')
  const title = header(page).locator('[data-concept-title]')
  await expect(title).toHaveAttribute('title', bstTitle)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const before = (await measureNavigation(navigation)).boxes

  // Exercise a title wider than the current lesson names using the existing header.
  await title.evaluate((element) => {
    element.textContent = 'Binary Search Trees: Ordering, Operations, Traversals, and Performance Tradeoffs'
  })
  await expect(title).toHaveCSS('text-overflow', 'ellipsis')
  expect(await title.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeGreaterThan(tolerance)
  const after = await expectNavigationFits(navigation, '320px · long concept title')
  expectSameGeometry(after, before, '320px · header after lengthening the concept title')
})

test('BST and AVL lesson links remain separate and the tree selector replaces the current URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 })
  await page.goto('.' + bstLesson)
  await expectTreeHeader(page, 'bst', 'Learn')
  await header(page).getByRole('link', { name: 'AVL lesson', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(avlLesson + '$'))
  const avl = await expectTreeHeader(page, 'avl', 'Learn')
  await modeLink(avl, 'Experiment').click()

  const treeType = page.getByRole('combobox', { name: 'Tree type', exact: true })
  const avlUrl = new RegExp(treePath + '\\?tree=avl$')
  const bstUrl = new RegExp(treePath + '$')
  await expect(page).toHaveURL(avlUrl)
  await expect(treeType).toHaveValue('avl')
  await expectTreeHeader(page, 'avl', 'Experiment')
  const historyLength = await page.evaluate(() => history.length)
  await treeType.selectOption('bst')
  await expect(page).toHaveURL(bstUrl)
  await scrollTo(page, 0)
  await expectTreeHeader(page, 'bst', 'Experiment')
  await treeType.selectOption('avl')
  await expect(page).toHaveURL(avlUrl)
  await scrollTo(page, 0)
  await expectTreeHeader(page, 'avl', 'Experiment')
  await treeType.selectOption('bst')
  await expect(page).toHaveURL(bstUrl)
  expect(await page.evaluate(() => history.length)).toBe(historyLength)
  await page.goBack()
  await expect(page).toHaveURL(new RegExp(avlLesson + '$'))
  await expectTreeHeader(page, 'avl', 'Learn')
  await page.goForward()
  await expect(page).toHaveURL(bstUrl)
  await expect(treeType).toHaveValue('bst')
  await scrollTo(page, 0)
  await expectTreeHeader(page, 'bst', 'Experiment')

  await page.goto('.' + treePath + '?tree=avl')
  await expect(treeType).toHaveValue('avl')
  await expectTreeHeader(page, 'avl', 'Experiment')
  await page.reload()
  await expect(page).toHaveURL(avlUrl)
  await expect(treeType).toHaveValue('avl')
  await expectTreeHeader(page, 'avl', 'Experiment')
})

test('Caching publication date is machine-readable and absent from the lesson and its library card', async ({ page }) => {
  const publicationDate = /\b(?:Oct(?:ober)?\.?\s+20,?\s+2026|20\s+Oct(?:ober)?\.?\s+2026|2026-10-20(?:T[\d:.]+Z?)?)\b/i
  await page.goto(cachingRoutes.Learn)
  const article = page.locator('main article')
  await expect(article.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(article).not.toContainText(publicationDate, { useInnerText: true })
  await expect(page.locator('meta[property="article:published_time"]')).toHaveAttribute('content', /^2026-10-20(?:T|$)/)

  await page.goto('./learn/')
  const card = page.locator('.lesson-row').filter({
    has: page.getByRole('link', { name: 'Caching', exact: true }),
  })
  await expect(card).toBeVisible()
  await expect(card).not.toContainText(publicationDate, { useInnerText: true })
})
