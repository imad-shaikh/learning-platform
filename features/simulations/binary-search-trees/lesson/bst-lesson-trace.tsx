'use client'

import { useId, useState } from 'react'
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
  stabilizeFrames,
  NODE_RADIUS,
  type TraceFrame,
} from './bst-trace-layout'
import styles from './bst-lesson-trace.module.css'

export function TraceTree({ frame, title = 'Binary search tree step', description: detail }: { frame: TraceFrame; title?: string; description?: string }) {
  const id = useId()
  const { layout, activeId, visitedIds, invalidId } = frame
  const { viewBox } = layout
  const description = detail ?? (layout.positions.length
    ? `Tree with ${layout.positions.length} ${layout.positions.length === 1 ? 'node' : 'nodes'}.`
    : 'The tree is empty.')
  return (
    <svg className={styles.tree} viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
      style={{ aspectRatio: `${viewBox.width} / ${viewBox.height}` }} role="img"
      aria-labelledby={`${id}-title`} aria-describedby={`${id}-desc`} preserveAspectRatio="xMidYMid meet">
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-desc`}>{description}</desc>
      {layout.positions.length === 0
        ? <text className={styles.emptyLabel} x={viewBox.width / 2} y={viewBox.height / 2} textAnchor="middle" dominantBaseline="central">empty tree</text>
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
            <circle r={NODE_RADIUS} />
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

// A tabbed selector following the Caching policy-comparison pattern. Selecting a variant remounts its
// LessonAnimation (via key), so each variant has independent playback that starts from its own first frame.
export type Variant = { id: string; label: string; title: string; testId: string; frames: readonly [TraceFrame, ...TraceFrame[]] }

export function VariantSelector({ group, label, variants }: { group: string; label: string; variants: readonly [Variant, ...Variant[]] }) {
  const [activeId, setActiveId] = useState(variants[0].id)
  const active = variants.find((variant) => variant.id === activeId) ?? variants[0]
  const tablist = useId()
  return (
    <div className={styles.selector} data-testid={`${group}-selector`}>
      <div className={styles.tabs} role="tablist" aria-label={label}>
        {variants.map((variant) => (
          <button key={variant.id} type="button" role="tab" id={`${tablist}-${variant.id}`}
            aria-selected={variant.id === activeId}
            className={variant.id === activeId ? `${styles.tab} ${styles.tabActive}` : styles.tab}
            onClick={() => setActiveId(variant.id)}>{variant.label}</button>
        ))}
      </div>
      <div role="tabpanel" aria-labelledby={`${tablist}-${active.id}`}>
        {/* key resets playback to the first frame when the variant changes */}
        <BstTrace key={active.id} title={active.title} frames={active.frames} testId={active.testId} />
      </div>
    </div>
  )
}

// --- Frame builders, each reusing the deterministic engine ------------------------------------------------

function openingFrame(tree: BstTree, label: string, caption: string, overrides: Partial<TraceFrame> = {}): TraceFrame {
  return { id: 'start', label, caption, layout: layoutTraceTree(tree), activeId: null, visitedIds: new Set(), ...overrides }
}

function operationFrames(seed: readonly number[], operation: BstOperation, value: number | undefined, opening: TraceFrame): [TraceFrame, ...TraceFrame[]] {
  const tree = createBst(seed)
  const plan = planBstOperation(tree, operation, value)
  return stabilizeFrames(framesFromSteps(plan.steps, opening))
}

function collectIds(tree: BstTree): string[] {
  const ids: string[] = []
  const visit = (node: BstTree['root']) => { if (!node) return; ids.push(node.id); visit(node.left); visit(node.right) }
  visit(tree.root)
  return ids
}

// A static, non-playback diagram: one tree with two neighbor relationships highlighted. Used to explain the
// predecessor/successor subtree and ancestor cases compactly, without a step-through.
export function BstNeighborDiagram() {
  const id = useId()
  // 45 is the right child of 40; 60 is a leaf under 70. So predecessor(50)=45 (subtree max) and
  // successor(60)=70 (nearest larger ancestor).
  const tree = (() => {
    const base = createBst([50, 30, 70, 20, 40, 60, 80])
    const forty = (function find(n: BstTree['root']): BstTree['root'] { return n ? (n.value === 40 ? n : find(n.left) ?? find(n.right)) : null })(base.root)
    forty!.right = { id: 'n45', value: 45, left: null, right: null }
    return { ...base, nodeCount: base.nodeCount + 1 }
  })()
  const layout = layoutTraceTree(tree)
  const highlight: Record<string, 'predecessor' | 'successor' | 'target'> = {}
  for (const { node } of layout.positions) {
    if (node.value === 50) highlight[node.id] = 'target'
    if (node.value === 45) highlight[node.id] = 'predecessor'
    if (node.value === 60) highlight[node.id] = 'target'
    if (node.value === 70) highlight[node.id] = 'successor'
  }
  const { viewBox } = layout
  return (
    <figure className={styles.diagram} data-testid="bst-neighbor-diagram">
      <svg className={styles.tree} viewBox={`0 0 ${viewBox.width} ${viewBox.height}`}
        style={{ aspectRatio: `${viewBox.width} / ${viewBox.height}` }} role="img" aria-labelledby={`${id}-t`}>
        <title id={`${id}-t`}>Predecessor 45 of 50 lies in its left subtree; successor 70 of 60 is an ancestor.</title>
        <g aria-hidden="true" className={styles.edges}>
          {layout.edges.map((edge) => <line key={edge.id} x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2} />)}
        </g>
        {layout.positions.map(({ node, x, y }) => {
          const role = highlight[node.id]
          const className = [styles.node, role === 'target' && styles.nodeActive, role === 'predecessor' && styles.nodePredecessor, role === 'successor' && styles.nodeSuccessor].filter(Boolean).join(' ')
          return (
            <g key={node.id} className={className} style={{ transform: `translate(${x}px, ${y}px)` }}>
              <circle r={NODE_RADIUS} />
              <text textAnchor="middle" dominantBaseline="central">{node.value}</text>
            </g>
          )
        })}
      </svg>
      <figcaption className={styles.diagramCaption}>
        <span><strong className={styles.predecessorKey}>Subtree case:</strong> 50 has a left subtree, so its predecessor is that subtree's maximum, 45.</span>
        <span><strong className={styles.successorKey}>Ancestor case:</strong> 60 has no right child, so its successor is the nearest ancestor reached by turning left, 70.</span>
      </figcaption>
    </figure>
  )
}

// 1. Global ordering and an invalid subtree placement. (Single trace, no variants.)
export function BstOrderingTrace() {
  const valid = createBst([50, 30, 70, 40, 60])
  // A deliberately invalid tree: 20 sits in 50's right subtree even though 20 < 50. Built by hand because the
  // engine never produces an invariant violation.
  const invalid = (() => {
    const base = createBst([50, 70])
    const right = base.root!.right!
    right.left = { id: 'bad', value: 20, left: null, right: null }
    return { ...base, nodeCount: 3 }
  })()
  const frames = stabilizeFrames([
    openingFrame(valid, 'Valid tree', 'Every value left of a node is smaller, and every value to the right is larger. The rule covers whole subtrees, not only direct children.'),
    { ...openingFrame(valid, 'Check a subtree', 'Below 50, the left subtree holds 30 and 40, both under 50. The right subtree holds 60 and 70, both above 50.'), visitedIds: new Set(collectIds(valid)) },
    openingFrame(invalid, 'Invalid placement', 'Here 20 sits in the right subtree of 50. Its parent 70 is larger, so the local link looks valid, but 20 is smaller than the ancestor 50, so the ordering invariant fails.', { invalidId: 'bad', activeId: 'bad' }),
  ])
  return <BstTrace title="Ordering across whole subtrees" frames={frames} testId="bst-trace-ordering" />
}

// 2. Search then insertion on the same tree. (Single trace.)
export function BstSearchInsertTrace() {
  const seed = [50, 30, 70, 20, 40, 60]
  // Build both runs as raw frames with distinct id prefixes, then stabilize the concatenation once so ids are
  // unique and the viewBox is fixed across the whole sequence.
  const search = framesFromSteps(planBstOperation(createBst(seed), 'search', 65).steps,
    openingFrame(createBst(seed), 'Search 65', 'Follow one comparison path from the root. Each step rules out a whole subtree.'), 'search-')
  const insert = framesFromSteps(planBstOperation(createBst(seed), 'insert', 65).steps,
    openingFrame(createBst(seed), 'Insert 65', '65 was absent, so insertion reuses the same path and adds a node at the first empty link.'), 'insert-')
  const frames = stabilizeFrames([...search, ...insert.slice(1)])
  return <BstTrace title="Search, then insert along the same path" frames={frames} testId="bst-trace-search-insert" />
}

// 3. Deletion as THREE selectable cases. Seed chosen so each case is accurate:
//    delete 20 = leaf; delete 60 = one child (right child 65); delete 50 = two children.
export function BstDeletionTrace() {
  const seed = [50, 30, 70, 20, 40, 60, 80, 65]
  const variants: [Variant, ...Variant[]] = [
    {
      id: 'leaf', label: 'Leaf', title: 'Delete a leaf', testId: 'bst-trace-delete-leaf',
      frames: operationFrames(seed, 'delete', 20, openingFrame(createBst(seed), 'Delete leaf 20', '20 has no children. Clearing its parent link removes it and the tree stays ordered.')),
    },
    {
      id: 'one-child', label: 'One child', title: 'Delete a node with one child', testId: 'bst-trace-delete-one',
      frames: operationFrames(seed, 'delete', 60, openingFrame(createBst(seed), 'Delete 60', '60 has a single child, 65. That child takes 60’s place, keeping every value on the correct side.')),
    },
    {
      id: 'two-children', label: 'Two children', title: 'Delete a node with two children', testId: 'bst-trace-delete-two',
      frames: operationFrames(seed, 'delete', 50, openingFrame(createBst(seed), 'Delete 50', 'Copy the inorder successor, the smallest value in the right subtree, then remove the successor from its original position.')),
    },
  ]
  return <VariantSelector group="bst-deletion" label="Deletion case" variants={variants} />
}

// 4. Four selectable traversal orders on one tree.
export function BstTraversalTrace() {
  const seed = [50, 30, 70, 20, 40, 60, 80]
  const variant = (id: string, label: string, order: BstOperation, caption: string): Variant => ({
    id, label, title: `${label} traversal`, testId: `bst-trace-${id}`,
    frames: operationFrames(seed, order, undefined, openingFrame(createBst(seed), `${label} traversal`, caption)),
  })
  const variants: [Variant, ...Variant[]] = [
    variant('inorder', 'Inorder', 'inorder', 'Left, node, right. For a BST this reads the values in sorted order.'),
    variant('preorder', 'Preorder', 'preorder', 'Node, left, right. A parent is recorded before its descendants.'),
    variant('postorder', 'Postorder', 'postorder', 'Left, right, node. Descendants are processed before their parent.'),
    variant('level-order', 'Level-order', 'level-order', 'A FIFO queue visits the tree one level at a time, left to right.'),
  ]
  return <VariantSelector group="bst-traversal" label="Traversal order" variants={variants} />
}

// 5. Balanced vs skewed construction as two selectable builds from the same values.
export function BstShapeTrace() {
  const build = (order: readonly number[], kind: 'balanced' | 'skewed'): [TraceFrame, ...TraceFrame[]] => {
    let tree = emptyBst()
    const frames: TraceFrame[] = []
    order.forEach((value, index) => {
      tree = planBstOperation(tree, 'insert', value).finalTree
      frames.push({
        id: `${kind}-${index}`,
        label: index === 0 ? `Insert ${value}` : `Insert ${value}`,
        caption: index === order.length - 1
          ? (kind === 'balanced' ? 'Inserting near the median keeps the height low, 3 here.' : 'Sorted input makes each node the next link in a one-sided chain, height 7.')
          : `Added ${value}.`,
        layout: layoutTraceTree(tree),
        activeId: lastInsertedId(tree, value),
        visitedIds: new Set(),
      })
    })
    return stabilizeFrames(frames)
  }
  const variants: [Variant, ...Variant[]] = [
    { id: 'balanced', label: 'Balanced', title: 'Balanced construction', testId: 'bst-trace-balanced', frames: build([50, 30, 70, 20, 40, 60, 80], 'balanced') },
    { id: 'skewed', label: 'Skewed', title: 'Skewed construction', testId: 'bst-trace-skewed', frames: build([20, 30, 40, 50, 60, 70, 80], 'skewed') },
  ]
  return <VariantSelector group="bst-shape" label="Tree shape" variants={variants} />
}

function lastInsertedId(tree: BstTree, value: number): string | null {
  let found: string | null = null
  const visit = (node: BstTree['root']) => { if (!node) return; if (node.value === value) found = node.id; visit(node.left); visit(node.right) }
  visit(tree.root)
  return found
}
