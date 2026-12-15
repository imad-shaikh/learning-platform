import { requestCacheItem } from './helpers/cache-experiment'
import { expect, test, type Page } from '@playwright/test'

const widths = [320, 390, 768, 1024, 1280, 1440, 1920]
const themes = ['light', 'dark'] as const

async function expectWorkspaceBounds(page: Page) {
  await expect(page.locator('aside:visible')).toHaveCount((page.viewportSize()?.width ?? 0) <= 720 ? 0 : 1)
  await expect.poll(() => page.locator('.visualizer-workspace').evaluate((workspace) => {
    const issues: string[] = []
    const viewportWidth = document.documentElement.clientWidth
    const parent = workspace.getBoundingClientRect()
    if (document.documentElement.scrollWidth > viewportWidth) issues.push('page scrolls horizontally')
    if (workspace.scrollWidth > workspace.clientWidth + 1) issues.push('workspace scrolls horizontally')
    if (parent.left < 0 || parent.right > viewportWidth + 1) issues.push('workspace extends outside viewport')
    const header = document.querySelector('.site-header')!
    const headerBounds = header.getBoundingClientRect()
    for (const link of header.querySelectorAll('a, button')) {
      const rect = link.getBoundingClientRect()
      if (rect.left < headerBounds.left - 1 || rect.right > headerBounds.right + 1) {
        issues.push(`clipped header control: ${link.getAttribute('aria-label') ?? link.textContent}`)
      }
    }
    for (const control of workspace.querySelectorAll('select, input, button, summary')) {
      const rect = control.getBoundingClientRect()
      if (!rect.width || !rect.height) continue
      const group = control.closest('.bst-field, .bst-operation, .bst-playback, .bst-config, .simulation-controls, .server-weight-controls, .simulation-actions, .bst-slot-list, .cache-request-list, .cache-result')
      const limit = group?.getBoundingClientRect() ?? parent
      if (rect.left < limit.left - 1 || rect.right > limit.right + 1 || rect.top < limit.top - 1 || rect.bottom > limit.bottom + 1) {
        issues.push(`overflowing control: ${control.textContent?.trim() || control.outerHTML.slice(0, 90)}`)
      }
    }
    return issues
  })).toEqual([])
}

for (const { width, theme } of [{ width: 320, theme: 'light' }, { width: 1440, theme: 'dark' }] as const) {
  test(`BST lookup and BFS keep their traces and results · ${width}px · ${theme}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: theme })
    await page.addInitScript((value) => localStorage.setItem('stackwise-theme', value), theme)
    await page.goto('./playground/binary-search-trees/')
    const operation = page.getByRole('combobox', { name: 'Operation' })
    const feedback = page.locator('.bst-tree-status[aria-live]')
    const highlightedLine = page.locator('.bst-pseudocode [aria-current="step"]')

    await operation.selectOption('level-order')
    await page.getByLabel('Speed').selectOption('1100')
    await page.getByRole('button', { name: 'Run level-order (BFS)' }).press('Enter')
    await page.getByRole('button', { name: 'Pause operation' }).click()
    await expect(highlightedLine).toContainText('adding left then right children')
    await expect(page.locator('.bst-node-active')).toHaveCount(1)
    await page.getByRole('button', { name: 'Step', exact: true }).press('Enter')
    await expect(page.getByText('Level-order (BFS): 50 → 30', { exact: true })).toBeVisible()
    await expectFittedTree(page, 7)
    await expectWorkspaceBounds(page)

    await page.getByLabel('Speed').selectOption('320')
    await page.getByRole('button', { name: 'Play operation' }).click()
    await expect(page.getByRole('button', { name: 'Play operation' })).toBeDisabled()
    await expect(feedback).toHaveText('Level-order (BFS): 50 → 30 → 70 → 20 → 40 → 60 → 80')

    await operation.selectOption('successor')
    await page.getByRole('textbox', { name: 'Value', exact: true }).fill('60')
    await page.getByRole('button', { name: 'Run successor' }).press('Enter')
    await expectWorkspaceBounds(page)
    await expect(highlightedLine).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Play operation' })).toBeDisabled()
    await expect(feedback).toHaveText('The inorder successor of 60 is 70.')
    await expectFittedTree(page, 7)
  })
}

test('BST lookup distinguishes missing values under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./playground/binary-search-trees/')
  const operation = page.getByRole('combobox', { name: 'Operation' })
  const feedback = page.locator('.bst-tree-status[aria-live]')
  const value = page.getByRole('textbox', { name: 'Value', exact: true })

  await operation.selectOption('maximum')
  await expect(value).toHaveCount(0)
  await page.getByRole('button', { name: 'Run maximum' }).click()
  await expect(feedback).toContainText('The maximum is 80.')
  await operation.selectOption('predecessor')
  await value.fill('20')
  await page.getByRole('button', { name: 'Run predecessor' }).click()
  await expect(feedback).toHaveText('20 has no inorder predecessor.')
  await value.fill('21')
  await page.getByRole('button', { name: 'Run predecessor' }).click()
  await expect(feedback).toHaveText('21 is not in the tree.')
  await page.getByLabel('Preset').selectOption('empty')
  await operation.selectOption('minimum')
  await page.getByRole('button', { name: 'Run minimum' }).click()
  await expect(feedback).toHaveText('The tree is empty. There is no minimum.')
  await expect(page.getByRole('button', { name: 'Play operation' })).toBeDisabled()
})

async function expectFittedTree(page: Page, nodes: number) {
  const canvas = page.getByRole('region', { name: 'Tree canvas' })
  await expect(canvas.locator('.bst-node')).toHaveCount(nodes)
  await expect.poll(() => canvas.evaluate((element) => {
    const bounds = element.getBoundingClientRect()
    const issues: string[] = []
    const diagram = element.querySelector('svg')
    if (diagram && Math.abs(diagram.width.baseVal.value - element.clientWidth) > 1) {
      issues.push('tree has not reflowed to the measured canvas width')
    }
    if (element.scrollWidth > element.clientWidth + 1) issues.push('tree requires horizontal scrolling')
    for (const node of element.querySelectorAll('.bst-node')) {
      const box = node.getBoundingClientRect()
      const shape = node.querySelector('rect')!.getBoundingClientRect()
      const label = node.querySelector('text')!.getBoundingClientRect()
      if (box.left < bounds.left + 1 || box.right > bounds.right - 1 || box.top < bounds.top + 1 || box.bottom > bounds.bottom - 1) {
        issues.push(`clipped node: ${node.getAttribute('aria-label')}`)
      }
      if (label.left < shape.left || label.right > shape.right || label.height < 10) {
        issues.push(`unreadable label: ${label.width} × ${label.height}`)
      }
    }
    return issues
  })).toEqual([])
}

for (const width of widths) {
  for (const theme of themes) {
    test(`visualizer workspace stays inside its bounds · ${width}px · ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ colorScheme: theme })
      await page.addInitScript((value) => localStorage.setItem('stackwise-theme', value), theme)
      await page.goto('./playground/binary-search-trees/')
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /\bdark\b/ : /^$/)
      await expectFittedTree(page, 7)
      await expectWorkspaceBounds(page)

      if (width > 720) {
        const workspace = page.locator('.visualizer-workspace')
        const expanded = await workspace.evaluate((element) => element.clientWidth)
        await page.getByRole('button', { name: 'Collapse visualizer navigator' }).click()
        await expect.poll(() => workspace.evaluate((element) => element.clientWidth)).toBeGreaterThan(expanded + 100)
        await expectFittedTree(page, 7)
        await expectWorkspaceBounds(page)
        await page.getByRole('button', { name: 'Expand visualizer navigator' }).click()
        await expectFittedTree(page, 7)
      }
      await page.getByLabel('Preset').selectOption('skewed')
      await expectFittedTree(page, 7)
      await page.getByLabel('Preset').selectOption('empty')
      await expect(page.getByText('The tree is empty.')).toBeVisible()
      await page.getByRole('button', { name: 'Run insert' }).click()
      await expectFittedTree(page, 1)
      await expectWorkspaceBounds(page)

      await page.goto('./playground/caching/')
      await page.getByRole('combobox', { name: 'Workload' }).selectOption('manual')
      await requestCacheItem(page, 'A')
      await expect(page.getByRole('status').filter({hasText: '80 ms from the database'})).toBeVisible()
      await requestCacheItem(page, 'A')
      await expect(page.getByRole('status').filter({hasText: '5 ms from the cache'})).toBeVisible()
      for (const key of ['B', 'C', 'D']) await requestCacheItem(page, key)
      await expect(page.getByText(/evicted A/i)).toBeVisible()
      await expectWorkspaceBounds(page)

      await page.goto('./playground/load-balancing/')
      await page.getByText('Advanced settings', { exact: true }).click()
      await page.getByText('Relative weights', { exact: true }).click()
      await page.getByRole('button', { name: 'Play', exact: true }).click()
      await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible()
      await expect(page.locator('.topology-node-client')).not.toContainText('0 generated')
      await expectWorkspaceBounds(page)
      await page.getByRole('button', { name: 'Pause', exact: true }).click()
    })
  }
}

test('BST fits when resized, keeps animation and challenge usable, and confines zoom overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./playground/binary-search-trees/')
  await page.getByLabel('Speed').selectOption('1100')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  await page.getByRole('button', { name: 'Step', exact: true }).click()
  await expect(page.locator('.bst-node-active')).toHaveCount(1)
  await expect(page.locator('.bst-pseudocode [aria-current="step"]')).toHaveCount(1)
  await page.setViewportSize({ width: 320, height: 844 })
  await expectFittedTree(page, 7)
  await expectWorkspaceBounds(page)
  await page.getByRole('tab', { name: 'Challenge' }).click()
  await page.getByRole('button', { name: 'Place 65 right of 60' }).press('Enter')
  await expect(page.getByRole('region', { name: 'Execution inspector' }).getByRole('status')).toContainText('Correct.')
  await expectFittedTree(page, 8)
  await expectWorkspaceBounds(page)

  await page.getByRole('tab', { name: 'Explore' }).click()
  await page.getByLabel('Operation', { exact: true }).selectOption('delete')
  await page.getByLabel('Value', { exact: true }).fill('50')
  await page.getByRole('button', { name: 'Run delete' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  await page.getByRole('button', { name: 'Step', exact: true }).click()
  await page.getByRole('button', { name: 'Step', exact: true }).click()
  await expect(page.locator('.bst-pseudocode [aria-current="step"]')).toContainText('Copy the successor value')
  await expectFittedTree(page, 8)
  await page.getByRole('textbox', { name: 'Custom values' }).fill(Array.from({ length: 31 }, (_, index) => String(index + 1)).join(', '))
  await page.getByRole('button', { name: 'Load values' }).click()
  const canvas = page.getByRole('region', { name: 'Tree canvas' })
  await expect(canvas.locator('.bst-node')).toHaveCount(31)
  const fit = page.getByRole('button', { name: 'Fit', exact: true })
  await expect(fit).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: '150%', exact: true }).click()
  expect(await canvas.evaluate((element) => element.scrollWidth > element.clientWidth && element.scrollHeight > element.clientHeight)).toBe(true)
  await canvas.focus()
  await canvas.press('ArrowRight')
  await expect.poll(() => canvas.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0)
  await expectWorkspaceBounds(page)
  await fit.click()
  await expect.poll(() => canvas.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
  await expectWorkspaceBounds(page)
})
