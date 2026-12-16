import { expect, test, type Page } from '@playwright/test'

const presets = [
  { name: 'LL', values: [30, 20], insert: 10, pivots: 1, directions: ['right'] },
  { name: 'RR', values: [10, 20], insert: 30, pivots: 1, directions: ['left'] },
  { name: 'LR', values: [30, 10], insert: 20, pivots: 2, directions: ['left', 'right'] },
  { name: 'RL', values: [10, 30], insert: 20, pivots: 2, directions: ['right', 'left'] },
] as const

async function expectWorkspaceFits(page: Page) {
  const workspace = page.locator('.visualizer-workspace')
  await expect.poll(() => workspace.evaluate((element) => {
    const viewportWidth = document.documentElement.clientWidth
    const bounds = element.getBoundingClientRect()
    if (document.documentElement.scrollWidth > viewportWidth || bounds.left < 0 || bounds.right > viewportWidth + 1) return false
    const config = element.querySelector('.bst-config')!.getBoundingClientRect()
    return [...element.querySelectorAll('.bst-config :is(select, input, button)')].every((control) => {
      const box = control.getBoundingClientRect()
      return box.left >= config.left - 1 && box.right <= config.right + 1
    })
  })).toBe(true)
}

async function expectRoot(page: Page, value: number) {
  await expect.poll(() => page.locator('.bst-node').evaluateAll((nodes) => nodes
    .map((node) => ({ top: node.getBoundingClientRect().top, value: node.querySelector('text')?.textContent }))
    .sort((left, right) => left.top - right.top)[0]?.value)).toBe(String(value))
}

test('AVL mode keeps the BST default, offers shared rotation presets, and labels its nodes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./playground/binary-search-trees/')
  const treeType = page.getByRole('combobox', { name: 'Tree type' })
  const preset = page.getByRole('combobox', { name: 'Preset' })
  const value = page.getByRole('textbox', { name: 'Value', exact: true })

  await expect(treeType).toHaveValue('bst')
  expect(await treeType.locator('option').evaluateAll((options) => options.map((option) => (option as HTMLOptionElement).value))).toEqual(['bst', 'avl'])
  await expect(page.getByRole('button', { name: 'Run insert' })).toBeVisible()

  for (const type of ['bst', 'avl']) {
    await treeType.selectOption(type)
    for (const item of presets) {
      await preset.selectOption(item.name.toLowerCase())
      await expect(value).toHaveValue(String(item.insert))
      const canvas = page.getByRole('region', { name: 'Tree canvas' })
      await expect(canvas.locator('.bst-node')).toHaveCount(2)
      await expect(canvas.locator('.bst-node[data-node-id]')).toHaveCount(2)
      if (type === 'avl') {
        await expect(canvas.getByRole('img', { name: new RegExp(`Node ${item.values[0]}, height 2, balance factor -?1`) })).toBeVisible()
        await expect(canvas.locator('.bst-node-metadata')).toHaveCount(2)
      } else {
        await expect(canvas.locator('.bst-node-metadata')).toHaveCount(0)
      }
    }
  }
  await page.getByLabel('Speed').selectOption('1100')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  const step = page.getByRole('button', { name: 'Step', exact: true })
  for (let index = 0; index < 3; index += 1) await step.press('Enter')
  await expect(page.locator('.bst-node-rotating-pivot')).toHaveCount(1)
  const seconds = await page.locator('.bst-node-active').evaluate((node) => parseFloat(getComputedStyle(node).transitionDuration))
  expect(seconds).toBeLessThan(0.001)
  await page.getByLabel('Speed').selectOption('320')
  await page.getByRole('button', { name: 'Play operation' }).click()
  await expect(step).toBeDisabled()
  await expectRoot(page, 20)
  const operation = page.getByRole('combobox', { name: 'Operation', exact: true })
  await operation.selectOption('search')
  await page.getByRole('button', { name: 'Run search' }).click()
  await expect(page.getByRole('img', { name: /Node 20, height 2, balance factor 0, current step/ })).toBeVisible()
  await expect(step).toBeDisabled()
  await treeType.selectOption('bst')
  await operation.selectOption('insert')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await expect(page.getByRole('button', { name: 'Step', exact: true })).toBeDisabled()
  await expectRoot(page, 10)
  await expect(page.locator('.bst-node')).toHaveCount(3)
})

test('AVL insertions expose each single or double rotation frame in order', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./playground/binary-search-trees/')
  await page.getByRole('combobox', { name: 'Tree type' }).selectOption('avl')
  await page.getByLabel('Speed').selectOption('1100')
  const canvas = page.getByRole('region', { name: 'Tree canvas' })
  await canvas.evaluate((element) => {
    element.addEventListener('transitionrun', (event) => {
      if ((event as TransitionEvent).propertyName === 'transform') element.setAttribute('data-motion-observed', 'true')
    })
  })

  for (const item of presets) {
    await page.getByRole('combobox', { name: 'Preset' }).selectOption(item.name.toLowerCase())
    const existingNodes = item.values.map((value) => canvas.getByRole('img', { name: new RegExp(`Node ${value},`) }))
    const ids = await Promise.all(existingNodes.map((node) => node.getAttribute('data-node-id')))
    await page.getByRole('button', { name: 'Run insert' }).click()
    await page.getByRole('button', { name: 'Pause operation' }).click()

    const step = page.getByRole('button', { name: 'Step', exact: true })
    for (let index = 0; index < 3; index += 1) await step.press('Enter')
    for (const [index, direction] of item.directions.entries()) {
      if (index) await step.press('Enter')
      await expect(page.locator('.bst-node-rotating-pivot')).toHaveCount(1)
      await expect(page.locator('.bst-node-active')).toHaveCount(1)
      await expect(page.locator('.bst-tree-status[aria-live]')).toContainText(new RegExp(`${item.name} case.*Rotate ${direction}`))
      await expect(page.locator('.bst-pseudocode [aria-current="step"]')).toContainText(item.pivots === 2 && index === 0 ? 'rotate that child first' : 'Rotate the unbalanced node')
    }
    await expect(canvas).toHaveAttribute('data-motion-observed', 'true')
    await expectRoot(page, 20)
    for (const [index, node] of existingNodes.entries()) await expect(node).toHaveAttribute('data-node-id', ids[index]!)
    await expect(page.locator('.bst-node[data-node-id]')).toHaveCount(3)
    await expect(page.getByRole('button', { name: 'Run insert' })).toBeVisible()
  }
  await expectWorkspaceFits(page)
})

test('switching a paused AVL operation restores its seed and keeps pending controls', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('./playground/binary-search-trees/')
  const type = page.getByRole('combobox', { name: 'Tree type' })
  const preset = page.getByRole('combobox', { name: 'Preset' })
  const operation = page.getByRole('combobox', { name: 'Operation', exact: true })
  const value = page.getByRole('textbox', { name: 'Value', exact: true })
  const nodes = page.getByRole('region', { name: 'Tree canvas' }).locator('.bst-node')

  await type.selectOption('avl')
  await preset.selectOption('ll')
  await value.fill('10')
  await page.getByRole('button', { name: 'Run insert' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  for (let step = 0; step < 18 && await page.getByRole('button', { name: 'Step', exact: true }).isEnabled(); step += 1) {
    await page.getByRole('button', { name: 'Step', exact: true }).click()
  }
  await operation.selectOption('delete')
  await value.fill('20')
  await page.getByRole('button', { name: 'Run delete' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  await page.getByRole('button', { name: 'Step', exact: true }).click()
  await type.selectOption('bst')

  await expect(page.getByRole('button', { name: 'Play operation' })).toBeDisabled()
  await expect(operation).toHaveValue('delete')
  await expect(value).toHaveValue('20')
  await expect(nodes).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Run delete' })).toBeVisible()

  await type.selectOption('avl')
  await expect(operation).toHaveValue('delete')
  await expect(value).toHaveValue('20')
  await expect(nodes).toHaveCount(2)
  await expect(page.locator('.bst-node-rotating-pivot')).toHaveCount(0)

  await page.getByRole('textbox', { name: 'Custom values' }).fill('8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7')
  await page.getByRole('button', { name: 'Load values' }).click()
  await value.fill('14')
  await page.getByRole('button', { name: 'Run delete' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  for (let step = 0; step < 18 && await page.getByRole('button', { name: 'Step', exact: true }).isEnabled(); step += 1) {
    await page.getByRole('button', { name: 'Step', exact: true }).click()
  }
  await value.fill('10')
  await page.getByRole('button', { name: 'Run delete' }).click()
  await page.getByRole('button', { name: 'Pause operation' }).click()
  for (let step = 0; step < 18 && await page.locator('.bst-node-rotating-pivot').count() === 0; step += 1) {
    await page.getByRole('button', { name: 'Step', exact: true }).click()
  }
  await expect(page.locator('.bst-node-rotating-pivot')).toHaveCount(1)
  await expect(page.locator('.bst-tree-status[aria-live]')).toContainText(/Rotate right/)
  await expect(page.locator('.bst-pseudocode [aria-current="step"]')).toContainText('Rotate the unbalanced node')
  await expectWorkspaceFits(page)
  await page.getByRole('button', { name: 'Play operation' }).click()
  await expect(page.getByRole('button', { name: 'Play operation' })).toBeDisabled()
  await expect(page.locator('.bst-tree-status[aria-live]')).toHaveText('Deleted 10. Balanced with 1 rotation.')
})
