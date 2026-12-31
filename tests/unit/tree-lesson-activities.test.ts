import { describe, expect, it } from 'vitest'
import { createBst, findBstNode, findInsertionTarget, planBstOperation } from '@/features/simulations/binary-search-trees/engine/tree'
import { createAvl, insertAvl, avlBalanceFactor } from '@/features/simulations/binary-search-trees/engine/avl'

describe('tree lesson example and transfer fixtures', () => {
  it('checks the BST successor example and independent construction activity', () => {
    const example = createBst([40, 20, 60, 50, 70, 45])
    expect(planBstOperation(example, 'successor', 40).matchedValue).toBe(45)
    const tree = createBst([40, 20, 60, 10, 30, 50, 25])
    const target = findInsertionTarget(tree, 27)
    expect(findBstNode(tree.root, target.parentId)?.value).toBe(25)
    expect(target.direction).toBe('right')
    expect(planBstOperation(tree, 'delete', 20).finalTree.root?.left?.value).toBe(25)
  })
  it('checks the AVL height example and both double-rotation questions', () => {
    const root = createAvl([40, 20, 60, 10]).root!
    expect(root.height).toBe(3)
    expect(avlBalanceFactor(root)).toBe(1)
    const lr = insertAvl(createAvl([50, 20]), 35)
    expect(lr.steps.filter(step => step.kind === 'rotate').map(step => step.direction)).toEqual(['left', 'right'])
    const rl = insertAvl(createAvl([15, 35]), 25)
    expect(rl.steps.filter(step => step.kind === 'rotate').map(step => step.direction)).toEqual(['right', 'left'])
    expect(rl.tree.root).toMatchObject({ value: 25, left: {value: 15}, right: {value: 35} })
  })
})
