import { createBst, type BstDirection, type BstNode } from '@/features/simulations/binary-search-trees/engine/tree'

// Promote one child and transfer its inner subtree back to the pivot.
function rotate(pivot: BstNode, side: BstDirection): BstNode {
  const child = pivot[side]!
  const inner = side === 'left' ? 'right' : 'left'
  return { ...child, [inner]: { ...pivot, [side]: child[inner] } }
}

const initial = createBst([40, 20, 60, 10, 30, 50, 80, 70, 90]).root!
const raised = rotate(initial, 'right')
const turned = { ...raised, left: rotate(raised.left!, 'left') }
const high = rotate(turned, 'right')

// Return through the same rotations in reverse, including across the loop boundary.
export const showcaseTrees = [initial, raised, turned, high, turned, raised]

type Point = { x: number; y: number }
type NodePosition = Point & { id: string; value: number }
type Edge = { from: string; to: string }

function arrange(root: BstNode) {
  const nodes = new Map<string, NodePosition>()
  const edges: Edge[] = []
  let rank = 0
  let maxDepth = 0

  function place(node: BstNode, depth: number) {
    const first = rank
    maxDepth = Math.max(maxDepth, depth)
    for (const child of [node.left, node.right]) {
      if (child) edges.push({ from: node.id, to: child.id })
    }
    if (node.left) place(node.left, depth + 1)
    const nodeRank = rank++
    const position = { id: node.id, value: node.value, x: 0, y: depth }
    nodes.set(node.id, position)
    if (node.right) place(node.right, depth + 1)
    const center = (first + rank - 1) / 2
    position.x = 24 + 46 * (nodeRank + center) / 2
  }

  place(root, 0)
  for (const node of nodes.values()) node.y = 23 + 196 * node.y / maxDepth
  return { nodes, edges }
}

function pairEdges(before: Edge[], after: Edge[]) {
  const remaining = [...after]
  const pairs = before.map((edge) => {
    const same = remaining.findIndex(({ from, to }) =>
      (edge.from === from && edge.to === to) || (edge.from === to && edge.to === from))
    if (same === -1) return { edge, next: undefined }
    remaining.splice(same, 1)
    // Keep the existing endpoint order even when the rotation reverses this link.
    return { edge, next: edge }
  })

  return pairs.map(({ edge, next }) => {
    if (next) return [edge, next] as const
    const sharedChild = remaining.findIndex(({ to }) => to === edge.to)
    const sharedParent = remaining.findIndex(({ from }) => from === edge.from)
    const match = sharedChild >= 0 ? sharedChild : Math.max(0, sharedParent)
    const [replacement] = remaining.splice(match, 1)
    return [edge, replacement] as const
  })
}

const layouts = showcaseTrees.map(arrange)
const transitions = layouts.map(({ edges }, index) => pairEdges(edges, layouts[(index + 1) % layouts.length].edges))

function between(from: Point, to: Point, amount: number) {
  return { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount }
}

export function showcasePose(position: number) {
  const step = Math.floor(position)
  const index = step % layouts.length
  const amount = position - step
  const from = layouts[index]
  const to = layouts[(index + 1) % layouts.length]
  const nodes = new Map([...from.nodes].map(([id, node]) => [
    id, { ...node, ...between(node, to.nodes.get(id)!, amount) },
  ]))
  const edges = transitions[index].map(([edge, next]) => ({
    from: between(nodes.get(edge.from)!, nodes.get(next.from)!, amount),
    to: between(nodes.get(edge.to)!, nodes.get(next.to)!, amount),
  }))
  return { nodes: [...nodes.values()], edges }
}
