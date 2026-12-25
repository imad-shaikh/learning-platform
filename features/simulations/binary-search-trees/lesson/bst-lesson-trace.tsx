'use client'

import { useId } from 'react'
import { LessonAnimation } from '@/shared/ui/lesson-animation'
import {
  createBst,
  emptyBst,
  planBstOperation,
  type BstOperation,
  type BstTree,
} from '@/features/simulations/binary-search-trees/engine/tree'
import {
  framesFromSteps,
  layoutTraceTree,
  TRACE_VIEWBOX,
  type TraceFrame,
} from './bst-trace-layout'
import styles from './bst-lesson-trace.module.css'

function TraceTree({ frame }: { frame: TraceFrame }) {
  const id = useId()
  const { layout, activeId, visitedIds, invalidId } = frame
  const description = layout.positions.length
    ? `Tree with ${layout.positions.length} ${layout.positions.length === 1 ? 'node' : 'nodes'}.`
    : 'The tree is empty.'
  return (
    <svg className={styles.tree} viewBox={`0 0 ${TRACE_VIEWBOX.width} ${TRACE_VIEWBOX.height}`} role="img"
      aria-labelledby={`${id}-title`} aria-describedby={`${id}-desc`}>
      <title id={`${id}-title`}>Binary search tree step</title>
      <desc id={`${id}-desc`}>{description}</desc>
      {layout.positions.length === 0
        ? <text className={styles.emptyLabel} x={TRACE_VIEWBOX.width / 2} y={TRACE_VIEWBOX.height / 2} textAnchor="middle" dominantBaseline="central">empty tree</text>
        : null}
      <g aria-hidden="true" className={styles.edges}>
        {layout.edges.map((edge) => (
          <line key={edge.id} x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} />
        ))}
      </g>
      {layout.positions.map(({ node, x, y }) => {
        const active = node.id === activeId
        const visited = visitedIds.has(node.id)
        const invalid = node.id === invalidId
        const className = [styles.node, active && styles.nodeActive, visited && styles.nodeVisited, invalid && styles.nodeInvalid]
          .filter(Boolean).join(' ')
        return (
          <g key={node.id} className={className} style={{ transform: `translate(${x}px, ${y}px)` }} data-node-id={node.id}>
            <circle r="17" />
            <text textAnchor="middle" dominantBaseline="central">{node.value}</text>
          </g>
        )
      })}
    </svg>
  )
}

function BstTrace({ title, frames, testId }: { title: string; frames: readonly [TraceFrame, ...TraceFrame[]]; testId: string }) {
  return (
    <LessonAnimation<TraceFrame>
      title={title}
      frames={frames}
      testId={testId}
      traceKind="Step-through"
      stepDurationMs={1100}
      className={styles.figure}
      draw={(frame) => (
        <div className={styles.stage}>
          <TraceTree frame={frame} />
          {frame.collected?.length ? (
            <p className={styles.readout} aria-live="off"><span>Visited:</span> {frame.collected.join(', ')}</p>
          ) : null}
        </div>
      )}
    />
  )
}

// --- Frame builders, each reusing the deterministic engine ------------------------------------------------

function openingFrame(tree: BstTree, label: string, caption: string, overrides: Partial<TraceFrame> = {}): TraceFrame {
  return { id: 'start', label, caption, layout: layoutTraceTree(tree), activeId: null, visitedIds: new Set(), ...overrides }
}

function operationFrames(seed: readonly number[], operation: BstOperation, value: number | undefined, opening: TraceFrame): [TraceFrame, ...TraceFrame[]] {
  const tree = createBst(seed)
  const plan = planBstOperation(tree, operation, value)
  const frames = framesFromSteps(plan.steps, opening)
  return frames as [TraceFrame, ...TraceFrame[]]
}

// 1. Global ordering and an invalid subtree placement.
export function BstOrderingTrace() {
  const valid = createBst([50, 30, 70, 40, 60])
  // A deliberately invalid tree: 20 sits in 50's RIGHT subtree even though 20 < 50. Built by hand because the
  // engine never produces an invariant violation.
  const invalid = (() => {
    const base = createBst([50, 70])
    const right = base.root!.right!
    right.left = { id: 'bad', value: 20, left: null, right: null }
    return { ...base, nodeCount: 3 }
  })()
  const frames: [TraceFrame, ...TraceFrame[]] = [
    openingFrame(valid, 'Valid tree', 'Every value left of a node is smaller; every value right is larger. The rule holds for whole subtrees, not only direct children.'),
    { ...openingFrame(valid, 'Check a subtree', 'Under 50, the left subtree holds 30, 40 — all below 50. The right subtree holds 60, 70 — all above 50.'), visitedIds: new Set(valid.root ? collectIds(valid) : []) },
    openingFrame(invalid, 'Invalid placement', 'Here 20 was placed in 50’s right subtree. Its parent 70 is larger, so the local link looks fine, but 20 is smaller than the ancestor 50. The global invariant fails.', { invalidId: 'bad', activeId: 'bad' }),
  ]
  return <BstTrace title="Ordering across whole subtrees" frames={frames} testId="bst-trace-ordering" />
}

function collectIds(tree: BstTree): string[] {
  const ids: string[] = []
  const visit = (node: BstTree['root']) => { if (!node) return; ids.push(node.id); visit(node.left); visit(node.right) }
  visit(tree.root)
  return ids
}

// 2. Search then insertion on the same tree.
export function BstSearchInsertTrace() {
  const seed = [50, 30, 70, 20, 40, 60]
  const searchOpen = openingFrame(createBst(seed), 'Search 65', 'Follow one comparison path from the root. Each step discards a whole subtree.')
  const search = operationFrames(seed, 'search', 65, searchOpen)
  const insertOpen = openingFrame(createBst(seed), 'Insert 65', '65 was absent, so insertion reuses the same path and adds a node at the first empty link.')
  const insert = operationFrames(seed, 'insert', 65, insertOpen)
  const frames = [...search, ...insert.slice(1)] as [TraceFrame, ...TraceFrame[]]
  return <BstTrace title="Search, then insert along the same path" frames={frames} testId="bst-trace-search-insert" />
}

// 3. All three deletion cases.
export function BstDeletionTrace() {
  const seed = [50, 30, 70, 20, 40, 60, 80, 65]
  const leaf = operationFrames(seed, 'delete', 20, openingFrame(createBst(seed), 'Delete leaf 20', 'A leaf has no children. Clear the parent link and the tree stays ordered.'))
  const oneChild = operationFrames(seed, 'delete', 70, openingFrame(createBst(seed), 'Delete 70 (one child side)', 'Node 70 has a right subtree; its child takes its place. (60 is 70’s only left-side value here.)'))
  const twoChild = operationFrames(seed, 'delete', 50, openingFrame(createBst(seed), 'Delete 50 (two children)', 'Copy the inorder successor — the smallest value in the right subtree — then remove that successor’s original node.'))
  const divider = (label: string, caption: string, seedValues: readonly number[]): TraceFrame =>
    openingFrame(createBst(seedValues), label, caption)
  const frames = [
    divider('Case 1 · leaf', 'Delete 20, a leaf.', seed), ...leaf.slice(1),
    divider('Case 2 · one child', 'Delete 70, which has one child subtree.', seed), ...oneChild.slice(1),
    divider('Case 3 · two children', 'Delete 50, which has two children.', seed), ...twoChild.slice(1),
  ] as [TraceFrame, ...TraceFrame[]]
  return <BstTrace title="Deletion: leaf, one child, two children" frames={frames} testId="bst-trace-deletion" />
}

// 4. Four traversal orders on one tree.
export function BstTraversalTrace() {
  const seed = [50, 30, 70, 20, 40, 60, 80]
  const build = (order: BstOperation, label: string, caption: string) =>
    operationFrames(seed, order, undefined, openingFrame(createBst(seed), label, caption)).slice(1)
  const frames = [
    openingFrame(createBst(seed), 'Inorder', 'Left, node, right. For a BST this reads the values in sorted order.'),
    ...build('inorder', 'Inorder', 'Visiting left before each node yields sorted output.'),
    openingFrame(createBst(seed), 'Preorder', 'Node, left, right. The parent is recorded before its descendants.'),
    ...build('preorder', 'Preorder', 'Each node is visited before its subtrees.'),
    openingFrame(createBst(seed), 'Postorder', 'Left, right, node. Descendants are processed before their parent.'),
    ...build('postorder', 'Postorder', 'Each node is visited after both subtrees.'),
    openingFrame(createBst(seed), 'Level-order', 'A FIFO queue visits the tree one level at a time, left to right.'),
    ...build('level-order', 'Level-order', 'Nodes are visited by depth, children queued left before right.'),
  ] as [TraceFrame, ...TraceFrame[]]
  return <BstTrace title="Four traversal orders" frames={frames} testId="bst-trace-traversals" />
}

// 5. Balanced vs skewed construction from the same values in different insertion orders.
export function BstShapeTrace() {
  const balancedOrder = [50, 30, 70, 20, 40, 60, 80]
  const skewedOrder = [20, 30, 40, 50, 60, 70, 80]
  const buildSequence = (order: readonly number[], prefix: string): TraceFrame[] => {
    let tree = emptyBst()
    const frames: TraceFrame[] = []
    order.forEach((value, index) => {
      tree = planBstOperation(tree, 'insert', value).finalTree
      frames.push({
        id: `${prefix}-${index}`,
        label: index === 0 ? `${prefix === 'bal' ? 'Balanced' : 'Skewed'} · insert ${value}` : `insert ${value}`,
        caption: index === order.length - 1
          ? `${prefix === 'bal' ? 'Inserting near the median keeps height low (3 here).' : 'Sorted input makes each node the next in a one-sided chain (height 7).'}`
          : `Added ${value}.`,
        layout: layoutTraceTree(tree),
        activeId: lastInsertedId(tree, value),
        visitedIds: new Set(),
      })
    })
    return frames
  }
  const frames = [...buildSequence(balancedOrder, 'bal'), ...buildSequence(skewedOrder, 'skew')] as [TraceFrame, ...TraceFrame[]]
  return <BstTrace title="Balanced versus skewed construction" frames={frames} testId="bst-trace-shape" />
}

function lastInsertedId(tree: BstTree, value: number): string | null {
  let found: string | null = null
  const visit = (node: BstTree['root']) => { if (!node) return; if (node.value === value) found = node.id; visit(node.left); visit(node.right) }
  visit(tree.root)
  return found
}
