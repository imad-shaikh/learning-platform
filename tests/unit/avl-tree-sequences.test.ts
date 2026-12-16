import { describe, expect, it } from 'vitest'
import { createAvl, deleteAvl, emptyAvl, insertAvl, type AvlNode, type AvlTree } from '@/features/simulations/binary-search-trees/engine/avl'

type Operation = { kind: 'insert' | 'delete'; value: number }

function assertTree(tree: AvlTree, expected: readonly number[], balanced = true) {
  const ids = new Map<number, string>()
  const visit = (node: AvlNode | null, min = -Infinity, max = Infinity): number => {
    if (!node) return 0
    expect(node.value).toBeGreaterThan(min)
    expect(node.value).toBeLessThan(max)
    const leftHeight = visit(node.left, min, node.value)
    ids.set(node.value, node.id)
    const rightHeight = visit(node.right, node.value, max)
    expect(node.height).toBe(1 + Math.max(leftHeight, rightHeight))
    if (balanced) expect(Math.abs(leftHeight - rightHeight)).toBeLessThanOrEqual(1)
    return node.height
  }

  visit(tree.root)
  expect([...ids.keys()]).toEqual([...expected].sort((a, b) => a - b))
  expect(new Set(ids.values()).size).toBe(ids.size)
  expect(tree.nodeCount).toBe(expected.length)
  return ids
}

const sequence: Operation[] = [
  ...[40, 20, 60, 10, 30, 50, 70, 5, 15, 25, 35, 45, 55, 65, 75, 1, 8, 12, 18, 22, 28, 32, 38, 42, 48, 52, 58, 62, 68, 72, 78]
    .map((value): Operation => ({ kind: 'insert', value })),
  { kind: 'insert', value: 30 },
  ...[1, 75, 40, 20, 65, 5, 50, 30, 78, 10, 60, 22, 42, 8, 70, 35, 15, 55, 25, 45, 12, 68, 18, 52, 28, 62, 32, 58, 38, 48, 72]
    .map((value): Operation => ({ kind: 'delete', value })),
  { kind: 'delete', value: 404 },
  ...[33, 11, 77, 3, 19, 57, 43, 67, 23, 73, 13, 53, 63, 37, 47, 17, 27, 7, 59, 29]
    .map((value): Operation => ({ kind: 'insert', value })),
]

describe('AVL mixed operation sequences', () => {
  it('matches a sorted Set reference while preserving AVL and rotation invariants', () => {
    let tree = emptyAvl()
    const reference = new Set<number>()
    let previousIds = new Map<number, string>()

    for (const operation of sequence) {
      const original = tree
      const originalSnapshot = structuredClone(tree)
      const expectedResult = operation.kind === 'insert'
        ? reference.has(operation.value) ? 'duplicate' : 'inserted'
        : reference.has(operation.value) ? 'deleted' : 'not-found'
      const outcome = operation.kind === 'insert'
        ? insertAvl(tree, operation.value)
        : deleteAvl(tree, operation.value)

      expect(outcome.result).toBe(expectedResult)
      expect(original).toEqual(originalSnapshot)

      if (expectedResult === 'inserted') reference.add(operation.value)
      if (expectedResult === 'deleted') reference.delete(operation.value)

      const expected = [...reference]
      const ids = assertTree(outcome.tree, expected)
      for (const [value, id] of previousIds) {
        if (reference.has(value)) expect(ids.get(value)).toBe(id)
      }
      const operationIds = new Set(ids.values())
      for (const step of outcome.steps) {
        // Intermediate frames can be unbalanced while preserving all other invariants.
        if ('tree' in step) expect(assertTree(step.tree, expected, false)).toEqual(ids)
        if (step.kind !== 'rotate') continue
        expect(operationIds.has(step.pivotId)).toBe(true)
        expect(operationIds.has(step.promotedId)).toBe(true)
        expect(step.promotedId).not.toBe(step.pivotId)
      }

      tree = outcome.tree
      previousIds = ids
    }
  })

  it('continues rebalancing from the first rotated subtree to a higher ancestor', () => {
    const values = [4, 6, 5, 8, 2, 10, 12, 7, 3, 1, 9, 11]
    const tree = createAvl(values)
    const { steps, tree: deleted } = deleteAvl(tree, 4)
    const rotations = steps.filter((step) => step.kind === 'rotate')
    expect(rotations).toMatchObject([
      { rotationCase: 'LL', direction: 'right', pivotId: 'n9', tree: { root: { value: 5, left: { value: 2 } } } },
      { rotationCase: 'RR', direction: 'left', pivotId: 'n3', tree: { root: { value: 8 } } },
    ])
    assertTree(deleted, values.filter((value) => value !== 4))
  })
})
