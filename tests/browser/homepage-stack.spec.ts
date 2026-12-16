import { expect, test, type Page } from '@playwright/test'

const layerNames = ['stkwise', 'Understand how things work.', 'See the logic in action.', 'Test your understanding.']

const counter = (page: Page, count: number) => page.getByText(`len(stk) = ${count}`, { exact: true })
const emptyAnnouncement = (page: Page) => page.getByRole('status').filter({ hasText: /^Stack empty$/ })
const pop = (page: Page) => page.getByRole('button', { name: /^Pop (current|final) layer$/ })
const push = (page: Page) => page.getByRole('button', { name: 'Push previous layer back' })
const progress = (page: Page) => page.evaluate(() =>
  scrollY * 4 / (document.documentElement.scrollHeight - innerHeight))

async function openStack(page: Page, width = 1280, height = 900) {
  await page.setViewportSize({ width, height })
  await page.goto('./')
  await expect(page.locator('[data-stack-mode]')).toHaveAttribute('data-stack-mode', 'sticky')
  await expect(counter(page, 4)).toBeVisible()
}

async function scrollToLayer(page: Page, index: number) {
  await page.evaluate((layer) => {
    const range = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo(0, range * layer / 4)
  }, index)
  await expect(counter(page, 4 - index)).toBeVisible()
}

for (const [viewport, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]] as const) {
  test(`homepage stack follows reversible native scrolling on ${viewport}`, async ({ page }) => {
    await openStack(page, width, height)
    await expect(page.locator('[data-stack-mode]')).toHaveCSS('color-scheme', 'dark')
    await expect(page.locator('[data-on]')).toHaveCount(4)
    for (const index of [0, 1, 2, 3, 4, 3, 2, 1, 0]) {
      await scrollToLayer(page, index)
      await expect(page.locator('[data-on="true"]')).toHaveCount(4 - index)
      const active = page.getByRole('article')
      if (index < 4) {
        await expect(emptyAnnouncement(page)).toHaveCount(0)
        await expect(active).toHaveCount(1)
        await expect(active).toHaveAccessibleName(layerNames[index])
        await expect(active.getByRole('heading', { name: layerNames[index], exact: true })).toBeInViewport()
        const contained = await active.evaluate((card) => {
          const outer = card.getBoundingClientRect()
          return [...card.querySelectorAll('a, button, select, [role="img"]')].every((element) => {
            const box = element.getBoundingClientRect()
            return box.left >= outer.left - 1 && box.right <= outer.right + 1 &&
              box.top >= outer.top - 1 && box.bottom <= outer.bottom + 1
          })
        })
        expect(contained).toBe(true)
      } else {
        await expect(active).toHaveCount(0)
        await expect(page.getByText('[ ]', { exact: true })).toBeInViewport()
        await expect(emptyAnnouncement(page)).toHaveCSS('clip-path', 'inset(50%)')
        await expect(pop(page)).toBeDisabled()
        expect(await page.evaluate(() => Math.abs(document.documentElement.scrollHeight - scrollY - innerHeight))).toBeLessThan(2)
      }
      await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeInViewport()
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.locator('footer')).toHaveCount(0)
  })
}

test('the stack digit reverses with scrolling and settles on the actual count', async ({ page }) => {
  await openStack(page, 320, 800)
  const readout = page.locator('[aria-atomic="true"]')
  const reel = readout.locator('[style*="--digit"]')
  const row = readout.locator('../..')
  const height = await row.evaluate((element) => element.getBoundingClientRect().height)
  const lineHeight = await reel.evaluate((element) => parseFloat(getComputedStyle(element).lineHeight))
  const position = () => reel.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42)

  await expect(reel).toHaveCSS('transition-property', 'transform')
  await expect.poll(position).toBe(-4 * lineHeight)

  expect(await readout.evaluate((element) => {
    const box = element.getBoundingClientRect()
    return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2))
  })).toBe(true)

  await scrollToLayer(page, 2)
  await expect.poll(position).toBe(-2 * lineHeight)
  await scrollToLayer(page, 1)
  await expect.poll(position).toBeLessThan(-2 * lineHeight)

  // Reverse before the push animation has time to finish.
  for (const layer of [4, 3, 0, 4]) {
    await scrollToLayer(page, layer)
    await expect(reel).toHaveCSS('--digit', String(4 - layer))
    await expect(page.locator('[data-on="true"]')).toHaveCount(4 - layer)
    expect(await row.evaluate((element) => element.getBoundingClientRect().height)).toBe(height)
  }
  await expect.poll(position).toBe(0)
  await expect(emptyAnnouncement(page)).toHaveCount(1)
})

test('short desktop cards share a centerline before and after interaction', async ({ page }) => {
  await openStack(page, 1920, 768)
  const card = page.getByRole('article')
  const centers = () => card.evaluate((element) => {
    function center(node: Element) {
      const { top, height } = node.getBoundingClientRect()
      return top + height / 2
    }
    return [element, ...Array.from(element.children).slice(1)].map(center)
  })
  async function expectCentered() {
    const [axis, copy, example] = await centers()
    expect(Math.abs(copy - axis)).toBeLessThan(1)
    expect(Math.abs(example - axis)).toBeLessThan(1)
  }

  for (const index of [0, 1, 2, 3]) {
    await scrollToLayer(page, index)
    await expectCentered()
    if (index === 1) {
      await page.getByRole('button', { name: 'Advance tree' }).click()
    } else if (index === 2) {
      await page.getByRole('button', { name: 'Run BFS' }).click()
      await expectCentered()
      const result = page.getByRole('status').filter({ hasText: /Found a path through/ })
      await expect(result).toBeVisible({ timeout: 10000 })
      await expect(result).toBeInViewport()
    } else if (index === 3) {
      await page.getByRole('button', { name: 'B. 9' }).click()
      await expect(page.getByRole('status').filter({ hasText: /Not quite/ })).toBeInViewport()
    }
    await expectCentered()
  }
})

test('keyboard push and pop reach each layer and stop at the ends', async ({ page }) => {
  await openStack(page)
  await expect(push(page)).toBeDisabled()
  await pop(page).focus()
  for (const count of [3, 2, 1, 0]) {
    await page.keyboard.press('Enter')
    await expect(counter(page, count)).toBeVisible()
    await expect(pop(page)).toBeFocused()
  }
  await expect(pop(page)).toBeDisabled()
  await push(page).focus()
  for (const count of [1, 2, 3, 4]) {
    await page.keyboard.press('Space')
    await expect(counter(page, count)).toBeVisible()
  }
  await expect(push(page)).toBeDisabled()
})

test('homepage examples use real interactions and link to the libraries', async ({ page }) => {
  await openStack(page, 390, 844)
  await scrollToLayer(page, 1)
  const tree = page.getByRole('button', { name: 'Advance tree' })
  await expect(tree).toHaveCSS('cursor', 'pointer')
  await expect(tree.locator('[data-tree-node]')).toHaveCount(9)
  await expect(tree.locator('line')).toHaveCount(8)

  await scrollToLayer(page, 2)
  const firstCell = page.getByRole('gridcell', { name: 'Open cell, row 1, column 1' })
  await firstCell.focus()
  await page.keyboard.press('ArrowRight')
  const secondCell = page.getByRole('gridcell', { name: 'Open cell, row 1, column 2' })
  await expect(secondCell).toBeFocused()
  await page.keyboard.press('Space')
  await expect(page.getByRole('gridcell', { name: 'Wall cell, row 1, column 2' })).toBeFocused()
  await page.getByRole('button', { name: 'New maze' }).click()
  await expect(secondCell).toBeVisible()
  await page.getByRole('button', { name: 'Run BFS' }).click()
  await expect(page.getByText(/Found a path through/)).toBeVisible({ timeout: 10000 })

  await scrollToLayer(page, 3)
  await page.getByRole('button', { name: 'B. 9' }).click()
  await expect(page.getByText(/^Not quite/)).toBeVisible()
  await page.getByRole('button', { name: 'C. 12' }).click()
  await expect(page.getByText(/^Correct\./)).toBeVisible()

  const destinations = [
    [3, 'Open practice', /\/practice\/$/],
    [2, 'Open the playground', /\/playground\/$/],
    [1, 'Browse lessons', /\/learn\/$/],
  ] as const
  for (const [index, linkName, url] of destinations) {
    await scrollToLayer(page, index)
    await page.getByRole('link', { name: linkName, exact: true }).click()
    await expect(page).toHaveURL(url)
    await expect(page.locator('[data-stack-mode]')).toHaveCount(0)
    await page.goBack()
    await expect(page.locator('[data-stack-mode="sticky"]')).toBeVisible()
  }
})

for (const [width, height] of [[320, 480], [375, 568], [375, 667], [390, 700], [430, 932]]) {
  test(`mobile stack fits every card at ${width} × ${height}`, async ({ page }) => {
    await openStack(page, width, height)
    await page.evaluate(() => document.fonts.ready)
    const [backCard, controls] = await Promise.all([page.locator('#practice').boundingBox(), push(page).boundingBox()])
    expect(backCard!.y + backCard!.height + 11).toBeLessThan(controls!.y)
    for (const index of [0, 1, 2, 3, 4]) {
      await scrollToLayer(page, index)
      await expect(push(page)).toBeInViewport({ ratio: 1 })
      await expect(pop(page)).toBeInViewport({ ratio: 1 })
      if (index === 4) break
      const card = page.getByRole('article')
      if (index === 3) await card.getByRole('button', { name: 'B. 9' }).click()
      expect(await card.evaluate(element => {
        const card = element.getBoundingClientRect()
        return [...element.querySelectorAll('h1, h2, a, button, select, [role="img"], [role="status"]')].every(child => {
          const box = child.getBoundingClientRect()
          return box.left >= card.left - 1 && box.right <= card.right + 1 &&
            box.top >= card.top - 1 && box.bottom <= card.bottom + 1
        })
      })).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}

test('mobile cards follow the scroll position through departure and return', async ({ page }) => {
  await openStack(page, 390, 844)
  const layers = page.locator('#welcome').locator('..')
  const native = await page.evaluate(() => CSS.supports('animation-timeline: scroll(root block)') &&
    CSS.supports('animation-range: -75% 25%'))
  const first = page.locator('#welcome')
  const start = (await first.boundingBox())!
  for (const index of [1, 2, 3, 4, 0]) {
    await scrollToLayer(page, index)
    if (index > 0) await expect(first).toHaveCSS('opacity', '0')
    if (index < 4) {
      const card = page.getByRole('article')
      await expect(card).toHaveCSS('opacity', '1')
      await expect.poll(async () => Math.abs((await card.boundingBox())!.y - start.y)).toBeLessThan(1)
    }
    const value = await layers.evaluate(el => el.style.getPropertyValue('--stack-progress'))
    if (native) expect(value).toBe('')
    else expect(Number(value)).toBeCloseTo(index, 1)
  }
})

test('mobile buttons and native scrolling resolve to the same boundaries', async ({ page }) => {
  await openStack(page, 390, 700)
  await expect(push(page)).toBeDisabled()
  const settle = async (index: number) => {
    // A near-zero transform can still have one button frame queued. Wait for
    // native snapping to resume before starting the next independent scroll.
    await expect(page.locator('[data-moving]')).toHaveCount(0)
    await expect(page.locator('html')).toHaveCSS('scroll-snap-type', 'y mandatory')
    await expect.poll(async () => Math.abs(await progress(page) - index)).toBeLessThan(.02)
    await expect(counter(page, 4 - index)).toBeVisible()
  }
  await pop(page).click()
  await expect(counter(page, 3)).toBeVisible()
  await push(page).click()
  await settle(0)

  // Native snap aligns a scroll ending between cards. Buttons use the same stops.
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * .2))
  await settle(1)
  for (const index of [2, 3, 4]) {
    await pop(page).click()
    await settle(index)
  }
  await expect(pop(page)).toBeDisabled()
  for (const index of [3, 2, 1, 0]) {
    await push(page).click()
    await settle(index)
  }
})

test('short portrait mobile runs BFS, DFS and A* and keeps results inside the card', async ({ page }) => {
  await openStack(page, 320, 480)
  await scrollToLayer(page, 2)
  const card = page.getByRole('article')
  const algorithm = card.getByRole('combobox', { name: 'Pathfinding algorithm' })
  for (const [value, name] of [['bfs', 'BFS'], ['dfs', 'DFS'], ['a-star', 'A*']]) {
    await algorithm.selectOption(value)
    await card.getByRole('button', { name: `Run ${name}`, exact: true }).click()
    await expect(card.getByText(`${name} is exploring the grid.`)).toBeVisible()
    await expect(card.locator('[data-state="visited"]').first()).toBeVisible()
    await expect(card.getByLabel('Pathfinding results')).toBeInViewport({ ratio: .99, timeout: 10000 })
    await expect(card.getByText(/Found a path through/)).toBeVisible()
    await expect(counter(page, 2)).toBeVisible()
    await card.getByRole('button', { name: 'Reset' }).click()
    await expect(card.locator('[data-state="visited"], [data-state="path"]')).toHaveCount(0)
  }
  const wall = card.locator('[data-cell="0:3"]')
  await expect(wall).toHaveAttribute('data-state', 'wall')
  await card.getByRole('button', { name: 'New maze' }).click()
  await expect(wall).not.toHaveAttribute('data-state', 'wall')
})

test('landscape uses flow and returning to short portrait restores the current card', async ({ page }) => {
  await openStack(page, 390, 700)
  await scrollToLayer(page, 3)
  const answer = page.getByRole('button', { name: 'C. 12' })
  await answer.click()
  await answer.focus()
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.getByRole('article')).toHaveCount(4)
  await expect(answer).toBeInViewport()
  await expect(answer).toBeFocused()
  await page.setViewportSize({ width: 320, height: 568 })
  await expect(counter(page, 1)).toBeVisible()
  await expect(page.getByText(/^Correct\./)).toBeInViewport()
  await expect(page.getByRole('article')).toHaveCount(1)
  await expect(pop(page)).toBeInViewport({ ratio: 1 })
  await expect(answer).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})

test('portrait viewport changes around the old cutoff preserve the active card and controls', async ({ page }) => {
  await openStack(page, 375, 680)
  await scrollToLayer(page, 3)
  const answer = page.getByRole('button', { name: 'C. 12' })
  await answer.click()
  await answer.focus()
  for (const height of [600, 568, 680]) {
    await page.setViewportSize({ width: 375, height })
    await page.evaluate(() => window.visualViewport?.dispatchEvent(new Event('resize')))
    await expect(counter(page, 1)).toBeVisible()
    await expect(answer).toBeFocused()
    await expect(page.getByText(/^Correct\./)).toBeInViewport({ ratio: 1 })
    await expect(pop(page)).toBeInViewport({ ratio: 1 })
    await expect(push(page)).toBeInViewport({ ratio: 1 })
  }
})

test('mobile input bursts accumulate, reverse and clamp independently of animation progress', async ({ page }) => {
  await openStack(page, 375, 568)
  async function burst(commands: string, expected: number) {
    await page.evaluate(sequence => {
      for (const command of sequence) {
        const label = command === '+' ? 'Pop' : 'Push'
        document.querySelector<HTMLButtonElement>(`button[aria-label^="${label}"]`)!.click()
      }
    }, commands)
    await expect.poll(async () => Math.abs(await progress(page) - expected)).toBeLessThan(.01)
    await expect(counter(page, 4 - expected)).toBeVisible()
  }
  await burst('++', 2)
  await burst('----', 0)
  await burst('++-', 1)
  await burst('-+++', 3)
  await burst('---++++++', 4)
  await expect(pop(page)).toBeDisabled()
  await burst('-----', 0)
  await expect(push(page)).toBeDisabled()
  await page.evaluate(() => {
    const button = document.querySelector<HTMLButtonElement>('button[aria-label^="Pop"]')!
    button.click()
    button.click()
    button.click()
  })
  await expect.poll(() => progress(page)).toBeGreaterThan(.1)
  await burst('--', 1)
})

test('touch swipes navigate over controls and demos without firing clicks', async ({ browserName, browser, baseURL }) => {
  test.skip(browserName !== 'chromium', 'Playwright exposes trusted touch drags through Chromium CDP')
  const context = await browser.newContext({ baseURL, viewport: { width: 375, height: 568 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto('./')
    await expect(counter(page, 4)).toBeVisible()
    const cdp = await context.newCDPSession(page)
    async function swipe(x: number, from: number, to: number) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: from }] })
      for (let step = 1; step <= 10; step++) {
        const y = from + (to - from) * step / 10
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] })
      }
      // Keep the finger down at the end of the drag to separate swipe distance from fling velocity.
      await page.waitForTimeout(120)
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    const control = (await push(page).boundingBox())!
    await swipe(control.x + 20, control.y + 15, control.y - 150)
    await expect(counter(page, 3)).toBeVisible()
    await expect.poll(async () => Math.abs(await progress(page) - 1)).toBeLessThan(.02)
    await swipe(8, 175, 405)
    await expect(counter(page, 4)).toBeVisible()
    await expect.poll(() => progress(page)).toBe(0)
    await pop(page).tap()
    await expect(counter(page, 3)).toBeVisible()
    await expect.poll(async () => Math.abs(await progress(page) - 1)).toBeLessThan(.02)
    await pop(page).tap()
    await expect(counter(page, 2)).toBeVisible()
    await expect.poll(async () => Math.abs(await progress(page) - 2)).toBeLessThan(.02)
    const cell = page.locator('[data-cell="0:3"]')
    const grid = (await cell.boundingBox())!
    await swipe(grid.x + 5, grid.y + 5, grid.y - 155)
    await expect.poll(async () => Math.abs(await progress(page) - 3)).toBeLessThan(.02)
    await expect(cell).toHaveAttribute('data-state', 'wall')
    const answer = page.getByRole('button', { name: 'C. 12' })
    const quiz = (await answer.boundingBox())!
    await swipe(quiz.x + 12, quiz.y + 15, quiz.y - 150)
    await expect(counter(page, 0)).toBeVisible()
    await expect(page.locator('#practice [aria-pressed="true"]')).toHaveCount(0)
    await push(page).tap()
    await expect.poll(async () => Math.abs(await progress(page) - 3)).toBeLessThan(.02)
    await answer.tap()
    await expect(page.getByText(/^Correct\./)).toBeVisible()
  } finally {
    await context.close()
  }
})

test('reduced motion exposes all four cards even on a short portrait viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('[data-stack-mode="flow"]')).toBeVisible()
  await expect(pop(page)).toHaveCount(0)
  await expect(page.getByRole('article')).toHaveCount(4)
  await page.getByRole('button', { name: 'B. 9' }).click()
  const feedback = page.getByText(/^Not quite/)
  await expect(feedback).toHaveCSS('animation-name', 'none')
  await page.setViewportSize({ width: 320, height: 600 })
  await expect(page.locator('[data-stack-mode="flow"]')).toBeVisible()
  const end = page.getByText('[ ]', { exact: true })
  await end.scrollIntoViewIfNeeded()
  await expect(end).toBeInViewport()
  await expect(emptyAnnouncement(page)).toHaveCount(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('preview reports viewport dimensions and the motion fallback', async ({ page }) => {
  test.skip(process.env.NEXT_PUBLIC_STACK_DIAGNOSTICS !== '1', 'Diagnostics are enabled only in preview builds')
  await openStack(page, 320, 480)
  await page.getByText('Stack diagnostics · mobile').click()
  await expect(page.getByText('Layout viewport 320 × 480 CSS px')).toBeVisible()
  await expect(page.getByText('Small viewport height after safe-area insets 480 CSS px')).toBeVisible()
  await expect(page.getByText('Fallback None')).toBeVisible()
  // Browser chrome can change the visual viewport without changing the layout viewport.
  await page.evaluate(() => {
    const viewport = window.visualViewport!
    Object.defineProperty(viewport, 'height', { configurable: true, value: 450 })
    viewport.dispatchEvent(new Event('resize'))
  })
  await expect(page.getByText('Visual viewport 320 × 450 CSS px')).toBeVisible()
  await expect(page.getByText('Stack diagnostics · mobile')).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByText('Stack diagnostics · flow')).toBeVisible()
  await expect(page.getByText('Reduced motion reduce')).toBeVisible()
  await expect(page.getByText('Fallback Reduced motion is enabled')).toBeVisible()
})


test('showcase animates the same nodes and edges, then pauses on an inactive mobile card', async ({ page }) => {
  await openStack(page, 390, 700)
  await scrollToLayer(page, 1)
  const nodes = page.locator('#learn [data-tree-node]')
  const edges = page.getByRole('button', { name: 'Advance tree' }).locator('line')
  const identity = () => nodes.evaluateAll((items) => items.map((item) => item.getAttribute('data-tree-node')))
  const pose = () => nodes.evaluateAll((items) => items.map((item) => item.getAttribute('transform')))
  const connectors = () => edges.evaluateAll((items) => items.map((item) => ['x1', 'y1', 'x2', 'y2'].map((attribute) => item.getAttribute(attribute))))
  const initialIds = await identity()
  const initialPose = await pose()
  const initialConnectors = await connectors()

  await expect.poll(pose, { timeout: 6000 }).not.toEqual(initialPose)
  await expect.poll(connectors).not.toEqual(initialConnectors)
  expect(await identity()).toEqual(initialIds)
  const beforeManual = await pose()
  await page.getByRole('button', { name: 'Advance tree' }).click()
  await expect.poll(pose).not.toEqual(beforeManual)
  await expect(counter(page, 3)).toBeVisible()

  await scrollToLayer(page, 2)
  const paused = await pose()
  // Sample beyond a rotation's duration to catch an animation still running on the hidden card.
  await page.waitForTimeout(1200)
  expect(await pose()).toEqual(paused)
  await scrollToLayer(page, 1)
  await expect.poll(pose, { timeout: 6000 }).not.toEqual(paused)
})

test('the showcase advances discretely when motion is reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('[data-stack-mode]')).toHaveAttribute('data-stack-mode', 'flow')
  await expect(page.locator('[data-stack-mode]')).toHaveCSS('color-scheme', 'dark')
  const root = page.locator('#learn [data-tree-node]').filter({ hasText: /^40$/ })
  const initial = await root.getAttribute('transform')
  await page.getByRole('button', { name: 'Advance tree' }).click()
  await expect(root).not.toHaveAttribute('transform', initial!)
  const advanced = await root.getAttribute('transform')
  await page.waitForTimeout(1100)
  await expect(root).toHaveAttribute('transform', advanced!)
})


test('manual tree input coalesces rapid advances and resumes autoplay after five idle seconds', async ({ page }) => {
  await page.clock.install()
  await openStack(page)
  await scrollToLayer(page, 1)
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 250)))
  const tree = page.getByRole('button', { name: 'Advance tree' })
  const nodes = tree.locator('[data-tree-node]')
  const pose = () => nodes.evaluateAll((items) => items.map((item) => item.getAttribute('transform')))
  const initial = await pose()

  await tree.press('Enter')
  await page.clock.runFor(320)
  expect(await pose()).not.toEqual(initial)
  await tree.press('Space')
  await page.clock.runFor(1400)
  // The second input claims the same rotation rather than stacking another one.
  await expect(nodes.filter({ hasText: /^60$/ })).toHaveAttribute('transform', / 23\)$/)
  const manualPose = await pose()

  await page.clock.runFor(3450)
  expect(await pose()).toEqual(manualPose)
  await page.clock.runFor(520)
  const autoplayPose = await pose()
  expect(autoplayPose).not.toEqual(manualPose)

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.runFor(1800)
  expect(await pose()).toEqual(autoplayPose)
})
