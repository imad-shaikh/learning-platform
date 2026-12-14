import { expect, test, type Locator, type Page } from '@playwright/test'

const workstationRoutes = [
  './playground/caching/',
  './playground/load-balancing/',
  './playground/binary-search-trees/',
] as const

const workspace = (page: Page) => page.getByRole('region', { name: 'Simulation workspace', exact: true })
const inspector = (page: Page) => page.getByRole('region', { name: 'Execution inspector', exact: true })
const button = (parent: Locator, name: string) => parent.getByRole('button', { name, exact: true })
const cacheCapacity = (parent: Locator) => parent.getByRole('slider', { name: /^Cache capacity\b/ })
const cacheRequests = (parent: Locator) => parent.getByRole('group', { name: 'Request an item', exact: true })

async function bounds(locator: Locator) {
  await expect(locator).toBeVisible()
  const box = await locator.boundingBox()
  if (!box) throw new Error(`Could not measure ${locator}`)
  return box
}

test('Phase 1 workstations keep controls with the canvas and reflow the inspector under the sticky header', async ({ page }) => {
  const tolerance = 1
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })

    for (const route of workstationRoutes) {
      await test.step(`${route} at ${width}px`, async () => {
        await page.goto(route)
        const simulation = workspace(page)
        const canvases = {
          './playground/caching/': simulation.getByRole('img', { name: /^The shopper sends requests to the app/ }),
          './playground/load-balancing/': simulation.locator('[aria-label="Live load balancer topology"]'),
          './playground/binary-search-trees/': simulation.getByRole('region', { name: 'Tree canvas', exact: true }),
        }
        const controls = {
          './playground/caching/': [cacheCapacity(simulation), simulation.getByRole('combobox', { name: 'Eviction policy' }), cacheRequests(simulation)],
          './playground/load-balancing/': [button(simulation, 'Step 100 ms'), button(simulation, 'Play')],
          './playground/binary-search-trees/': [button(simulation, 'Run insert'), button(simulation, 'Step')],
        }

        const area = await bounds(simulation)
        const canvas = await bounds(canvases[route])
        const panel = await bounds(inspector(page))

        for (const control of controls[route]) {
          const box = await bounds(control)
          expect(box.x).toBeGreaterThanOrEqual(area.x - tolerance)
          expect(box.x + box.width).toBeLessThanOrEqual(area.x + area.width + tolerance)
          expect(box.y).toBeGreaterThanOrEqual(area.y - tolerance)
          expect(box.y + box.height).toBeLessThanOrEqual(area.y + area.height + tolerance)
        }

        if (width === 1440) {
          const horizontalGap = Math.max(panel.x - (canvas.x + canvas.width), canvas.x - (panel.x + panel.width))
          const verticalOverlap = Math.min(canvas.y + canvas.height, panel.y + panel.height) - Math.max(canvas.y, panel.y)
          expect(horizontalGap).toBeGreaterThanOrEqual(-tolerance)
          expect(verticalOverlap).toBeGreaterThan(0)
        } else {
          expect(panel.y).toBeGreaterThanOrEqual(canvas.y + canvas.height - tolerance)
        }

        const header = page.locator('[data-learning-header]')
        await expect(header.getByRole('link', { name: 'Experiment', exact: true })).toHaveAttribute('aria-current', 'page')
        const headerTop = (await bounds(header)).y
        await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'instant' }))
        await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
        await expect.poll(async () => Math.abs((await bounds(header)).y - headerTop)).toBeLessThanOrEqual(tolerance)
      })
    }
  }
})

test('cache requests report the database miss and subsequent cache hit in the inspector', async ({ page }) => {
  await page.goto('./playground/caching/')
  const request = button(cacheRequests(workspace(page)), 'product:7')
  const panel = inspector(page)

  await request.click()
  await expect(panel.getByText('product:7 was a cache miss', { exact: true })).toBeVisible()
  await expect(panel).toContainText('80 ms from the database')

  await request.click()
  await expect(panel.getByText('product:7 was a cache hit', { exact: true })).toBeVisible()
  await expect(panel).toContainText('5 ms from the cache')
})

test('load balancing exposes relative weights and reports keyboard-driven simulation progress in the inspector', async ({ page }) => {
  await page.goto('./playground/load-balancing/')
  const simulation = workspace(page)
  const panel = inspector(page)
  const weights = page.getByText('Relative weights', { exact: true })
  await expect(weights).toBeHidden()
  await page.getByText('Advanced settings', { exact: true }).click()
  await expect(weights).toBeVisible()

  const step = button(simulation, 'Step 100 ms')
  const play = button(simulation, 'Play')
  const pause = button(simulation, 'Pause')
  await expect(panel.getByText('0.0s', { exact: true })).toBeVisible()
  await step.press('Enter')
  await expect(panel.getByText('0.1s', { exact: true })).toBeVisible()

  await play.press('Space')
  await expect(step).toBeDisabled()
  await expect(panel.getByText(/^(?:0\.[2-9]|[1-9]\d*\.\d)s$/)).toBeVisible()
  await pause.press('Enter')
  await expect(play).toBeVisible()
  await expect(step).toBeEnabled()
})

test('load balancing shows exact arrivals and reset stops a running simulation', async ({ page }) => {
  await page.clock.install()
  await page.goto('./playground/load-balancing/')
  const simulation = workspace(page)
  const panel = inspector(page)
  const step = button(simulation, 'Step 100 ms')

  for (let tick = 0; tick < 5; tick += 1) await step.click()
  await expect(panel.getByText('0.5s', { exact: true })).toBeVisible()
  await expect(simulation.getByText('6 generated', { exact: true })).toBeVisible()

  await button(simulation, 'Play').click()
  await expect(button(simulation, 'Pause')).toBeVisible()
  await button(simulation, 'Reset').click()
  await expect(button(simulation, 'Play')).toBeVisible()
  await page.clock.runFor(1000)
  await expect(panel.getByText('0.0s', { exact: true })).toBeVisible()
  await expect(simulation.getByText('0 generated', { exact: true })).toBeVisible()
})

test('stepping a BST insert changes the active pseudocode line in the inspector', async ({ page }) => {
  const start = new Date('2026-01-01T12:00:00Z')
  await page.clock.install({ time: start })
  await page.clock.pauseAt(new Date(start.getTime() + 60_000))
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  // The public WebKit run filled the server-rendered input before React could receive the edit.
  const scripts = Promise.withResolvers<void>()
  await page.route(/\/_next\/static\/chunks\/[^?]+\.js(?:\?|$)/, async (route) => {
    await scripts.promise
    await route.continue()
  })
  await page.goto('./playground/binary-search-trees/', { waitUntil: 'commit' })
  const simulation = workspace(page)
  const value = simulation.getByRole('textbox', { name: 'Value', exact: true })
  const run = button(simulation, 'Run insert')
  try {
    await expect(value).toBeDisabled()
    await expect(run).toBeDisabled()
  } finally {
    scripts.resolve()
  }

  await expect(value).toBeEditable()
  await value.fill('35')
  await run.press('Enter')

  const panel = inspector(page)
  const activeLine = panel.locator('[aria-current="step"]')
  await expect(activeLine).toHaveText('If smaller, move left.')
  await expect(panel.getByText('35 is less than 50; move left.', { exact: true })).toBeVisible()

  await button(simulation, 'Pause operation').press('Enter')
  await expect(button(simulation, 'Play operation')).toBeEnabled()
  await page.clock.runFor(1400)
  await expect(activeLine).toHaveText('If smaller, move left.')

  await button(simulation, 'Step').press('Enter')
  await expect(activeLine).toHaveText('If larger, move right.')
  await expect(panel.getByText('35 is greater than 30; move right.', { exact: true })).toBeVisible()
})
