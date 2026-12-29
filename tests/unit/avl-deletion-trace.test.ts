import { describe, expect, it } from 'vitest'
import { doubleRotationStages } from '@/features/simulations/binary-search-trees/lesson/avl-rotation-diagrams'
import { avlDeletionFrames } from '@/features/simulations/binary-search-trees/lesson/avl-deletion-trace'

const rootOf = (frames: ReturnType<typeof avlDeletionFrames>) =>
  frames.at(-1)!.layout.positions.find(({ depth }) => depth === 0)!.node.value

describe('AVL deletion lesson traces', () => {
  it('repairs an even heavy child with one right rotation', () => {
    const frames = avlDeletionFrames([40, 20, 50, 10, 30], 50)
    expect(frames.map(({ label }) => label)).toEqual(['Delete 50', 'Remove', 'Rotate right at 40'])
    expect(frames[1].caption).toContain('40 is +2 and its heavy child 20 is 0: LL.')
    expect(frames[2].caption).toContain('Every node is balanced.')
    expect(rootOf(frames)).toBe(20)
  })

  it('repairs two ancestors in turn', () => {
    const frames = avlDeletionFrames([4, 6, 5, 8, 2, 10, 12, 7, 3, 1, 9, 11], 4)
    expect(frames.map(({ label }) => label)).toEqual(['Delete 4', 'Remove', 'Rotate right at 3', 'Rotate left at 5'])
    expect(rootOf(frames)).toBe(8)
    expect(new Set(frames.map(({ layout }) => `${layout.viewBox.width}x${layout.viewBox.height}`)).size).toBe(1)
  })
})

describe('AVL double rotation diagram', () => {
  it('shows the engine shapes for the three stages', () => {
    const shape = doubleRotationStages().map(({ label, tree }) => [label, tree.root!.value, tree.root!.left?.value, tree.root!.right?.value])
    expect(shape).toEqual([['Insert 20', 30, 10, undefined], ['Left at 10', 30, 20, undefined], ['Right at 30', 20, 10, 30]])
  })
})
