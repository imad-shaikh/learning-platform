import { describe, expect, it } from 'vitest'
import {
  MAX_BST_NODES,
  chooseInsertionChallengeValue,
  createBst,
  emptyBst,
  findInsertionTarget,
  getInsertionSlots,
  insertBst,
  planBstOperation,
  searchBst,
  type BstNode,
  type BstTree,
} from '@/features/simulations/binary-search-trees/engine/tree'

const values = (node: BstNode | null): number[] => node ? [node.value, ...values(node.left), ...values(node.right)] : []

const assertInvariant = (node: BstNode | null, min = -Infinity, max = Infinity) => {
  if (!node) return
  expect(node.value).toBeGreaterThan(min)
  expect(node.value).toBeLessThan(max)
  assertInvariant(node.left, min, node.value)
  assertInvariant(node.right, node.value, max)
}

describe('binary search tree engine', () => {
  it('preserves ordering, ignores duplicates, and searches deterministically', () => {
    const tree = createBst([50, 30, 70, 30, 60, 80])
    expect(tree.nodeCount).toBe(5)
    assertInvariant(tree.root)
    expect(searchBst(tree, 60).result).toBe('found')
    expect(searchBst(tree, 61).result).toBe('not-found')
    expect(planBstOperation(tree, 'search', 60)).toEqual(planBstOperation(tree, 'search', 60))
  })

  it('rejects keys that would be rounded by JavaScript number representation', () => {
    const tree = createBst([2])
    const unsafe = Number.MAX_SAFE_INTEGER + 1
    expect(insertBst(tree, unsafe).tree).toBe(tree)
    expect(searchBst(tree, unsafe).steps).toHaveLength(0)
    expect(planBstOperation(tree, 'delete', unsafe).finalTree).toBe(tree)
  })

  it('handles leaf, one-child, two-child, and root deletion', () => {
    const base = createBst([50, 30, 70, 20, 40, 60, 80, 65])
    const leaf = planBstOperation(base, 'delete', 20).finalTree
    const oneChild = planBstOperation(leaf, 'delete', 60).finalTree
    const twoChildren = planBstOperation(oneChild, 'delete', 70).finalTree
    const root = planBstOperation(twoChildren, 'delete', 50).finalTree

    expect(values(leaf.root)).toContain(50)
    expect(values(oneChild.root)).not.toContain(60)
    expect(values(twoChildren.root)).not.toContain(70)
    expect(root.root?.value).toBe(65)
    assertInvariant(root.root)
  })

  it.each([
    { kind: 'leaf', input: [50, 30, 70], target: 30 },
    { kind: 'root with one child', input: [50, 70], target: 50 },
    { kind: 'deeper successor with a child', input: [50, 30, 80, 60, 65], target: 50 },
    { kind: 'immediate successor with no right child', input: [50, 30, 70], target: 50 },
    { kind: 'only node', input: [50], target: 50 },
  ])('keeps every deletion snapshot consistent for a $kind', ({ input, target }) => {
    const original = createBst(input)
    const plan = planBstOperation(original, 'delete', target)
    for (const { tree } of plan.steps) expect(tree.nodeCount).toBe(values(tree.root).length)
    expect(plan.steps.at(-1)).toMatchObject({ kind: 'delete', tree: plan.finalTree })
    expect(plan.finalTree.nodeCount).toBe(input.length - 1)
    expect(values(plan.finalTree.root)).not.toContain(target)
    expect(values(original.root)).toContain(target)
    assertInvariant(plan.finalTree.root)
  })

  it.each([
    { operation: 'predecessor', target: 50, result: 45, trace: [50, 30, 40, 45] },
    { operation: 'successor', target: 50, result: 55, trace: [50, 70, 60, 55] },
    { operation: 'predecessor', target: 55, result: 50, trace: [50, 70, 60, 55, 50] },
    { operation: 'successor', target: 45, result: 50, trace: [50, 30, 40, 45, 50] },
  ] as const)('finds the $operation of $target through the correct path', ({ operation, target, result, trace }) => {
    const tree = createBst([50, 30, 70, 40, 60, 45, 55])
    const plan = planBstOperation(tree, operation, target)
    const idAt = (node: BstNode | null, value: number): string | undefined => {
      if (!node || node.value === value) return node?.id
      return idAt(value < node.value ? node.left : node.right, value)
    }
    expect(plan.steps.map(({ nodeId }) => nodeId)).toEqual(trace.map((value) => idAt(tree.root, value)))
    expect(plan).toMatchObject({ result: 'found', matchedValue: result, finalTree: tree })
    expect(planBstOperation(tree, operation, target)).toEqual(plan)
  })

  it('distinguishes absent targets, absent neighbors, and an empty tree', () => {
    const tree = createBst([0, -2, 2])
    expect(planBstOperation(tree, 'successor', -1)).toMatchObject({ result: 'not-found' })
    expect(planBstOperation(tree, 'predecessor', -2)).toMatchObject({ result: 'no-neighbor' })
    expect(planBstOperation(tree, 'successor', 2)).toMatchObject({ result: 'no-neighbor' })
    expect(planBstOperation(createBst([0]), 'predecessor', 0)).toMatchObject({ result: 'no-neighbor' })
    expect(planBstOperation(emptyBst(), 'successor', 0)).toMatchObject({ result: 'empty' })
    expect(planBstOperation(tree, 'predecessor', 0.5)).toMatchObject({ result: 'not-found' })
  })

  it('returns all depth-first traversal orders', () => {
    const tree = createBst([50, 30, 70, 20, 40, 60, 80])
    expect(planBstOperation(tree, 'inorder').values).toEqual([20, 30, 40, 50, 60, 70, 80])
    expect(planBstOperation(tree, 'preorder').values).toEqual([50, 30, 20, 40, 70, 60, 80])
    expect(planBstOperation(tree, 'postorder').values).toEqual([20, 40, 30, 60, 80, 70, 50])
    expect(planBstOperation(emptyBst(), 'inorder').result).toBe('empty')
  })

  it('visits each breadth-first level left to right, even with missing children', () => {
    const tree = createBst([50, 30, 70, 40, 60, 35, 65])
    const plan = planBstOperation(tree, 'level-order')
    expect(plan.values).toEqual([50, 30, 70, 40, 60, 35, 65])
    expect(plan.steps.filter(({ kind }) => kind === 'visit').map(({ value }) => value)).toEqual(plan.values)
    expect(plan.steps.at(-1)?.kind).toBe('traversal')
    expect(plan.finalTree).toBe(tree)
    expect(planBstOperation(tree, 'level-order')).toEqual(plan)
  })

  it('traverses an empty tree and a skewed tree in level order', () => {
    const empty = planBstOperation(emptyBst(), 'level-order')
    expect(empty).toMatchObject({ result: 'empty', values: [] })
    expect(empty.steps).toHaveLength(1)
    expect(planBstOperation(createBst([40, 30, 20]), 'level-order').values).toEqual([40, 30, 20])
  })

  it.each([
    { operation: 'minimum', expected: [-5, -9, -12] },
    { operation: 'maximum', expected: [-5, 0, 8] },
  ] as const)('follows only the correct spine to find the $operation', ({ operation, expected }) => {
    const tree = createBst([-5, -9, 0, -12, -8, -2, 8])
    const plan = planBstOperation(tree, operation)
    expect(plan.steps.map(({ value }) => value)).toEqual(expected)
    expect(plan).toMatchObject({ result: 'found', matchedValue: expected.at(-1), finalTree: tree })
    expect(plan.steps.at(-1)?.kind).toBe('found')
    expect(planBstOperation(tree, operation)).toEqual(plan)
    expect(planBstOperation(createBst([0]), operation)).toMatchObject({ result: 'found', matchedValue: 0 })
    expect(planBstOperation(emptyBst(), operation)).toMatchObject({ result: 'empty' })
  })

  it('keeps repeated operation plans independent and respects the node limit', () => {
    const full = createBst(Array.from({ length: MAX_BST_NODES }, (_, index) => index))
    const limited = insertBst(full, MAX_BST_NODES + 1)
    expect(limited.result).toBe('limit')
    expect(limited.tree).toEqual(full)

    const first = planBstOperation(createBst([50, 30, 70]), 'insert', 65)
    const second = planBstOperation(createBst([50, 30, 70]), 'insert', 65)
    expect(first).toEqual(second)
  })

  it('exposes insertion targets and accessible empty-link slots for the challenge', () => {
    const tree = createBst([50, 30, 70, 20, 40, 60, 80])
    expect(findInsertionTarget(tree, 65)).toMatchObject({ parentId: 'n6', direction: 'right', duplicate: false })
    expect(findInsertionTarget(tree, 50).duplicate).toBe(true)
    expect(getInsertionSlots(tree)).toHaveLength(8)
  })

  it('selects deterministic unused challenge values and avoids unsolvable trees', () => {
    const tree = createBst([50, 65, 35, 0])
    const first = chooseInsertionChallengeValue(tree)
    expect(first).toBe(1)
    expect(chooseInsertionChallengeValue(tree, first)).toBe(2)
    expect(chooseInsertionChallengeValue(insertBst(tree, first!).tree)).toBe(2)
    expect(chooseInsertionChallengeValue(createBst([Number.MAX_SAFE_INTEGER, 65, 35]))).toBe(0)
    expect(chooseInsertionChallengeValue(createBst(Array.from({ length: MAX_BST_NODES }, (_, index) => index)))).toBeNull()
    expect(chooseInsertionChallengeValue(emptyBst())).toBeNull()
  })
})
