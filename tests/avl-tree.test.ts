import { describe, expect, it } from 'vitest'
import { avlBalanceFactor, createAvl, emptyAvl, insertAvl } from '@/lib/binary-search-tree/avl'
import { createBst } from '@/lib/binary-search-tree/tree'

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
})
