import { describe, expect, test } from 'vitest'
import { showcasePose, showcaseTrees } from '../components/homepage/tree-showcase-frames'
import type { BstNode } from '../features/simulations/binary-search-trees/engine/tree'

function inorder(root: BstNode | null): BstNode[] {
  return root ? [...inorder(root.left), root, ...inorder(root.right)] : []
}

function directedEdges(root: BstNode): string[] {
  return [root.left, root.right].flatMap((child) => child ? [`${root.id}:${child.id}`, ...directedEdges(child)] : [])
}

describe('homepage tree showcase', () => {
  test('cycles through four distinct ordered trees with stable identities and one pivot per transition', () => {
    const firstNodes = inorder(showcaseTrees[0]).map(({ id, value }) => ({ id, value }))
    expect(firstNodes.map(({ value }) => value)).toEqual([10, 20, 30, 40, 50, 60, 70, 80, 90])

    const topologies = showcaseTrees.map(directedEdges)
    expect(new Set(topologies.map((edges) => edges.join(',')))).toHaveLength(4)
    for (const [index, tree] of showcaseTrees.entries()) {
      expect(inorder(tree).map(({ id, value }) => ({ id, value }))).toEqual(firstNodes)
      const next = topologies[(index + 1) % topologies.length]
      const flipped = topologies[index].filter((edge) => next.includes(edge.split(':').reverse().join(':')))
      expect(flipped).toHaveLength(1)
    }
  })

  test('interpolates the same nine nodes and eight edges inside the canvas', () => {
    for (let index = 0; index < showcaseTrees.length; index++) {
      const from = showcasePose(index)
      const middle = showcasePose(index + .5)
      const to = showcasePose(index + 1)
      expect(middle.nodes.map(({ id }) => id)).toEqual(from.nodes.map(({ id }) => id))
      expect(middle.nodes).not.toEqual(from.nodes)
      expect(middle.nodes).not.toEqual(to.nodes)
      expect(middle.edges).toHaveLength(8)
      for (const { x, y } of middle.nodes) {
        expect(x).toBeGreaterThanOrEqual(17)
        expect(x).toBeLessThanOrEqual(416 - 17)
        expect(y).toBeGreaterThanOrEqual(17)
        expect(y).toBeLessThanOrEqual(242 - 17)
      }
    }
  })
})
