import { expect, test } from '@playwright/test'

const fixtures = [
  { id: 'binary-search-trees', prediction: 'A search for 45 reaches node 50.', wrong: 'Left subtree', right: 'Right subtree', activity: 'Activity: Construct a BST', first: '25', second: '25' },
  { id: 'avl-trees', prediction: 'Insert 50, 20, 35 into an empty AVL tree.', wrong: 'Single right rotation', right: 'Left-right rotation', activity: 'Activity: Rebalance an AVL tree', first: 'Right at 35, then left at 15', second: '25' },
]
for (const fixture of fixtures) {
  for (const theme of ['light', 'dark'] as const) {
    test(fixture.id + ' guided and independent checks in ' + theme, async ({ page }) => {
      await page.addInitScript(value => localStorage.setItem('stackwise-reading-theme', value), theme)
      await page.setViewportSize({width: 390, height: 844})
      await page.goto('./learn/' + fixture.id + '/')
      const prediction = page.locator('fieldset').filter({hasText: fixture.prediction})
      await expect(prediction).toBeVisible()
      await prediction.getByRole('button', {name: fixture.wrong, exact: true}).click()
      await expect(prediction.getByRole('status')).toContainText('Incorrect.')
      await prediction.getByRole('button', {name: fixture.right, exact: true}).focus()
      await page.keyboard.press('Enter')
      await expect(prediction.getByRole('status')).toContainText('Correct.')
      const activity = page.getByRole('heading', {name: fixture.activity}).locator('xpath=following-sibling::*[1]')
      const questions = activity.locator('fieldset')
      await expect(questions).toHaveCount(2)
      await questions.nth(0).getByRole('button', {name: fixture.first, exact: true}).click()
      await questions.nth(1).getByRole('button', {name: fixture.second, exact: true}).click()
      for (const question of await questions.all()) await expect(question.getByRole('status')).toContainText('Correct.')
      for (const width of [320, 390, 1280]) {
        await page.setViewportSize({width, height: 844})
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
        expect(await activity.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
      }
      await activity.screenshot({path: test.info().outputPath('activity.png')})
    })
  }
}

test('four inline choices form balanced rows at reading widths', async ({ page }) => {
  await page.goto('./learn/avl-trees/')
  const question = page.locator('fieldset').filter({hasText: 'Insert 50, 20, 35 into an empty AVL tree.'})
  const observed = new Set<number>()
  for (const width of [320, 390, 768, 1100, 1440, 1920]) {
    await page.setViewportSize({width, height: 844})
    const buttons = await question.getByRole('button').all()
    const positions = await Promise.all(buttons.map(button => button.boundingBox()))
    const rows = new Map<number, number>()
    for (const box of positions) {
      expect(box).not.toBeNull()
      const y = Math.round(box!.y)
      rows.set(y, (rows.get(y) ?? 0) + 1)
    }
    const available = await question.locator("[data-option-count]").evaluate(el => el.clientWidth)
    const columns = available >= 744 ? 4 : available >= 368 ? 2 : 1
    expect([...rows.values()]).toEqual(Array(4 / columns).fill(columns))
    observed.add(columns)
  }
  expect([...observed].sort()).toEqual([1, 2, 4])
})

for (const width of [390, 768, 1024, 1100]) {
  test('Contents stays available while reading at ' + width, async ({ page }) => {
    await page.setViewportSize({width, height: 844})
    await page.goto('./learn/avl-trees/')
    const heading = page.getByRole('heading', {name: 'Deletion', exact: true})
    await heading.evaluate(el => el.scrollIntoView({block: 'center'}))
    const button = page.getByRole('button', {name: 'Contents', exact: true})
    await expect(button).toBeInViewport()
    const before = await page.evaluate(() => scrollY)
    await button.click()
    const toc = page.getByRole('navigation', {name: 'Table of contents'})
    await expect(toc).toBeInViewport()
    expect(await page.evaluate(() => scrollY)).toBe(before)
    const destination = toc.getByRole('link', {name: 'Balance Factor', exact: true})
    await destination.click()
    await expect(toc).toBeHidden()
    await expect(page).toHaveURL(/#balance-factor$/)
    const target = page.getByRole('heading', {name: 'Balance Factor', exact: true})
    await expect.poll(async () => (await target.boundingBox())!.y - ((await button.boundingBox())!.y + (await button.boundingBox())!.height)).toBeGreaterThanOrEqual(0)
  })
}
