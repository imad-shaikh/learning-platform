import type { BstDirection, BstNode, BstTree } from './tree'

export type AvlNode = Omit<BstNode, 'left' | 'right'> & {
  left: AvlNode | null
  right: AvlNode | null
  height: number
}

export type AvlTree = Omit<BstTree, 'root'> & { root: AvlNode | null }
export type AvlRotationCase = 'LL' | 'RR' | 'LR' | 'RL'

export type AvlStep =
  | { kind: 'compare'; nodeId: string; nodeValue: number; target: number; direction?: BstDirection }
  | { kind: 'insert'; nodeId: string; value: number; tree: AvlTree }
  | { kind: 'find-successor'; nodeId: string; value: number }
  | { kind: 'delete'; nodeId: string; value: number; replacementId?: string; tree: AvlTree }
  | { kind: 'rotate'; rotationCase: AvlRotationCase; direction: BstDirection; pivotId: string; promotedId: string; tree: AvlTree }

type AvlResult = { tree: AvlTree; steps: AvlStep[]; result: 'inserted' | 'duplicate' | 'deleted' | 'not-found' | 'invalid-value' }
type Ancestor = { node: AvlNode; direction: BstDirection }

export function emptyAvl(): AvlTree {
  return { root: null, nodeCount: 0, nextNodeId: 1 }
}

const height = (node: AvlNode | null) => node?.height ?? 0

/** Positive means left-heavy. A missing child has height zero. */
export function avlBalanceFactor(node: AvlNode): number {
  return height(node.left) - height(node.right)
}

function withChild(node: AvlNode, direction: BstDirection, child: AvlNode | null): AvlNode {
  const next = { ...node, [direction]: child }
  return { ...next, height: 1 + Math.max(height(next.left), height(next.right)) }
}

function rotateLeft(pivot: AvlNode, promoted: AvlNode): AvlNode {
  return withChild(promoted, 'left', withChild(pivot, 'right', promoted.left))
}

function rotateRight(pivot: AvlNode, promoted: AvlNode): AvlNode {
  return withChild(promoted, 'right', withChild(pivot, 'left', promoted.right))
}

function locate(tree: AvlTree, target: number, steps: AvlStep[]) {
  const path: Ancestor[] = []
  let node = tree.root
  while (node) {
    if (target === node.value) {
      steps.push({ kind: 'compare', nodeId: node.id, nodeValue: node.value, target })
      break
    }
    const direction = target < node.value ? 'left' : 'right'
    steps.push({ kind: 'compare', nodeId: node.id, nodeValue: node.value, target, direction })
    path.push({ node, direction })
    node = node[direction]
  }
  return { node, path }
}

// Frames share unchanged subtrees and preserve their own root and cached heights.
function snapshot(tree: AvlTree, path: Ancestor[], subtree: AvlNode | null): AvlTree {
  for (let index = path.length - 1; index >= 0; index -= 1) {
    const { node, direction } = path[index]
    subtree = withChild(node, direction, subtree)
  }
  return { ...tree, root: subtree }
}

function rebalance(tree: AvlTree, path: Ancestor[], node: AvlNode, steps: AvlStep[]): AvlNode {
  const balance = avlBalanceFactor(node)
  if (Math.abs(balance) <= 1) return node

  const leftHeavy = balance > 1
  const heavy = leftHeavy ? 'left' : 'right'
  const outerRotation = leftHeavy ? 'right' : 'left'
  const child = node[heavy]!
  const childBalance = avlBalanceFactor(child)
  const inner = (leftHeavy ? childBalance < 0 : childBalance > 0) ? child[outerRotation] : null
  const rotationCase = leftHeavy ? (inner ? 'LR' : 'LL') : (inner ? 'RL' : 'RR')
  let promoted = child
  if (inner) {
    promoted = leftHeavy ? rotateLeft(child, inner) : rotateRight(child, inner)
    node = withChild(node, heavy, promoted)
    steps.push({
      kind: 'rotate', rotationCase, direction: heavy, pivotId: child.id, promotedId: promoted.id,
      tree: snapshot(tree, path, node),
    })
  }

  const rotated = leftHeavy ? rotateRight(node, promoted) : rotateLeft(node, promoted)
  steps.push({
    kind: 'rotate', rotationCase, direction: outerRotation, pivotId: node.id, promotedId: promoted.id,
    tree: snapshot(tree, path, rotated),
  })
  return rotated
}

function rebuild(tree: AvlTree, path: Ancestor[], subtree: AvlNode | null, steps: AvlStep[]): AvlTree {
  for (let ancestor = path.pop(); ancestor; ancestor = path.pop()) {
    const node = withChild(ancestor.node, ancestor.direction, subtree)
    subtree = rebalance(tree, path, node, steps)
  }
  return { ...tree, root: subtree }
}

export function insertAvl(tree: AvlTree, value: number): AvlResult {
  const steps: AvlStep[] = []
  if (!Number.isSafeInteger(value)) return { tree, steps, result: 'invalid-value' }
  const { node, path } = locate(tree, value, steps)
  if (node) return { tree, steps, result: 'duplicate' }

  const leaf: AvlNode = { id: `n${tree.nextNodeId}`, value, left: null, right: null, height: 1 }
  const next = { ...tree, nodeCount: tree.nodeCount + 1, nextNodeId: tree.nextNodeId + 1 }
  steps.push({ kind: 'insert', nodeId: leaf.id, value, tree: snapshot(next, path, leaf) })
  return { tree: rebuild(next, path, leaf, steps), steps, result: 'inserted' }
}

export function deleteAvl(tree: AvlTree, value: number): AvlResult {
  const steps: AvlStep[] = []
  if (!Number.isSafeInteger(value)) return { tree, steps, result: 'invalid-value' }
  const { node, path } = locate(tree, value, steps)
  if (!node) return { tree, steps, result: 'not-found' }

  let subtree = node.left ?? node.right
  let replacementId = subtree?.id
  if (node.left && node.right) {
    const successorPath: Ancestor[] = []
    let successor = node.right
    for (;;) {
      steps.push({ kind: 'find-successor', nodeId: successor.id, value: successor.value })
      if (!successor.left) break
      successorPath.push({ node: successor, direction: 'left' })
      successor = successor.left
    }

    // Move the successor by ID and remove its old link in the same frame.
    path.push({ node: withChild(successor, 'left', node.left), direction: 'right' }, ...successorPath)
    subtree = successor.right
    replacementId = successor.id
  }

  const next = { ...tree, nodeCount: tree.nodeCount - 1 }
  steps.push({ kind: 'delete', nodeId: node.id, value, replacementId, tree: snapshot(next, path, subtree) })
  return { tree: rebuild(next, path, subtree, steps), steps, result: 'deleted' }
}

export function createAvl(values: readonly number[] = []): AvlTree {
  return values.reduce((tree, value) => insertAvl(tree, value).tree, emptyAvl())
}
