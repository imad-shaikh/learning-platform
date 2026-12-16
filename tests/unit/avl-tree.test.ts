import { describe, expect, it } from 'vitest'
import { avlBalanceFactor, createAvl, deleteAvl, emptyAvl, insertAvl } from '@/features/simulations/binary-search-trees/engine/avl'
import { createBst } from '@/features/simulations/binary-search-trees/engine/tree'

it('keeps the previous AVL tree when a key is outside the safe integer range', () => {
  const tree = createAvl([10, 20, 30])
  expect(insertAvl(tree, Number.MAX_SAFE_INTEGER + 1)).toEqual({ tree, steps: [], result: 'invalid-value' })
})

describe('AVL tree engine', () => {
  it.each([
    { values: [30, 20, 10], rotationCase: 'LL', directions: ['right'], roots: [20] },
    { values: [10, 20, 30], rotationCase: 'RR', directions: ['left'], roots: [20] },
    { values: [30, 10, 20], rotationCase: 'LR', directions: ['left', 'right'], roots: [30, 20] },
    { values: [10, 30, 20], rotationCase: 'RL', directions: ['right', 'left'], roots: [10, 20] },
  ])('records each $rotationCase insertion rotation in order', ({ values, rotationCase, directions, roots }) => {
    const tree = createAvl(values.slice(0, -1))
    const inserted = insertAvl(tree, values[2])
    const rotations = inserted.steps.filter((step) => step.kind === 'rotate')

    expect(inserted.result).toBe('inserted')
    expect(inserted.steps.filter((step) => step.kind === 'insert')).toEqual([
      expect.objectContaining({ value: values[2], tree: expect.objectContaining({ nodeCount: 3 }) }),
    ])
    expect(rotations.map((step) => step.direction)).toEqual(directions)
    expect(rotations.every((step) => step.rotationCase === rotationCase)).toBe(true)
    expect(rotations.map((step) => step.tree.root?.value)).toEqual(roots)
    expect(rotations.at(-1)?.tree).toEqual(inserted.tree)
    expect(inserted.tree.root).toMatchObject({ value: 20, height: 2, left: { value: 10, height: 1 }, right: { value: 30, height: 1 } })
    expect(avlBalanceFactor(inserted.tree.root!)).toBe(0)
    expect(insertAvl(tree, values[2])).toEqual(inserted)
    expect(tree.nodeCount).toBe(2)
  })

  it('keeps AVL rotations separate from standard BST insertion', () => {
    expect(createBst([10, 20, 30]).root).toMatchObject({ value: 10, right: { value: 20, right: { value: 30 } } })
    expect(createAvl([10, 20, 30]).root?.value).toBe(20)
  })

  it('leaves the original tree and its ID counter intact on duplicates and invalid input', () => {
    const tree = insertAvl(emptyAvl(), -2).tree
    const duplicate = insertAvl(tree, -2)
    expect(duplicate.result).toBe('duplicate')
    expect(duplicate.steps).toEqual([{ kind: 'compare', nodeId: 'n1', nodeValue: -2, target: -2 }])
    expect(duplicate.tree).toBe(tree)
    for (const value of [NaN, Infinity, -Infinity, 0.5]) {
      expect(insertAvl(tree, value)).toEqual({ tree, steps: [], result: 'invalid-value' })
    }
    expect(insertAvl(tree, 0).tree.root?.right?.id).toBe('n2')
  })

  it.each([
    { values: [4, 2, 5, 1, 3], removed: 5, rotationCase: 'LL', directions: ['right'], root: 2 },
    { values: [2, 1, 4, 3, 5], removed: 1, rotationCase: 'RR', directions: ['left'], root: 4 },
    { values: [5, 2, 7, 4], removed: 7, rotationCase: 'LR', directions: ['left', 'right'], root: 4 },
    { values: [3, 1, 6, 4], removed: 1, rotationCase: 'RL', directions: ['right', 'left'], root: 4 },
  ])('rebalances a deletion with a $rotationCase rotation', ({ values, removed, rotationCase, directions, root }) => {
    const tree = createAvl(values)
    const deleted = deleteAvl(tree, removed)
    const rotations = deleted.steps.filter((step) => step.kind === 'rotate')
    expect(deleted.result).toBe('deleted')
    expect(deleted.tree.root?.value).toBe(root)
    expect(deleted.tree.nodeCount).toBe(values.length - 1)
    expect(rotations.map((step) => step.rotationCase)).toEqual(directions.map(() => rotationCase))
    expect(rotations.map((step) => step.direction)).toEqual(directions)
    expect(rotations.at(-1)?.tree).toEqual(deleted.tree)
    expect(deleteAvl(tree, removed)).toEqual(deleted)
  })

  it('moves the successor and reconnects its child in one deletion frame', () => {
    const tree = createAvl([50, 30, 80, 20, 40, 60, 90, 65])
    const deleted = deleteAvl(tree, 50)
    const frame = deleted.steps.find((step) => step.kind === 'delete')
    expect(deleted.steps.filter((step) => step.kind === 'find-successor').map((step) => step.value)).toEqual([80, 60])
    expect(frame).toMatchObject({ nodeId: 'n1', replacementId: 'n6', tree: { nodeCount: 7 } })
    expect(frame?.tree.root).toMatchObject({
      id: 'n6', value: 60, height: 3, left: { value: 30 }, right: { value: 80, left: { id: 'n8', value: 65 } },
    })
    expect(tree.root?.value).toBe(50)
    expect(deleted.tree).toEqual(frame?.tree)
  })

  it('handles immediate successors, one-child roots, the final leaf, and missing keys', () => {
    const rootWithSuccessor = deleteAvl(createAvl([2, 1, 3]), 2).tree
    expect(rootWithSuccessor.root).toMatchObject({ value: 3, left: { value: 1 }, right: null })
    const rootWithChild = deleteAvl(rootWithSuccessor, 3).tree
    expect(rootWithChild.root).toMatchObject({ value: 1, id: 'n2', height: 1 })
    const empty = deleteAvl(rootWithChild, 1).tree
    expect(empty).toEqual({ root: null, nodeCount: 0, nextNodeId: 4 })
    expect(deleteAvl(empty, 1)).toEqual({ tree: empty, steps: [], result: 'not-found' })
    expect(deleteAvl(rootWithChild, 10).tree).toBe(rootWithChild)
    expect(deleteAvl(rootWithChild, NaN)).toEqual({ tree: rootWithChild, steps: [], result: 'invalid-value' })
    expect(insertAvl(empty, 1).tree.root?.id).toBe('n4')
  })
})
