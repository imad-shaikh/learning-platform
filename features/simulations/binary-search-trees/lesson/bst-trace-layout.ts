import type { BstNode, BstStep, BstTree } from '@/features/simulations/binary-search-trees/engine/tree'

// Shared geometry for the embedded lesson traces. Each frame carries its own viewBox so a deep (skewed) tree
// gets a taller canvas instead of clipping. Nodes and edges are derived from one position map so they always
// share the same coordinates and move together.
const ROW_GAP = 48
const ORIGIN_Y = 28
const PADDING_X = 30
const NODE_RADIUS = 16
export const TRACE_WIDTH = 420

export type TracePosition = { node: BstNode; x: number; y: number; depth: number }
export type TraceEdge = { id: string; parentId: string; childId: string; x1: number; y1: number; x2: number; y2: number }
export type TraceViewBox = { width: number; height: number }
export type TraceLayout = { positions: TracePosition[]; byId: Map<string, TracePosition>; edges: TraceEdge[]; viewBox: TraceViewBox }

// Inorder index gives each node a horizontal slot; depth gives the row. Matches the playground's left-to-right
// order so the lesson and the Playground show the same shape.
export function layoutTraceTree(tree: BstTree): TraceLayout {
  const ordered: { node: BstNode; depth: number }[] = []
  const visit = (node: BstNode | null, depth: number) => {
    if (!node) return
    visit(node.left, depth + 1)
    ordered.push({ node, depth })
    visit(node.right, depth + 1)
  }
  visit(tree.root, 0)

  const count = ordered.length
  const maxDepth = ordered.reduce((max, item) => Math.max(max, item.depth), 0)
  const height = ORIGIN_Y * 2 + maxDepth * ROW_GAP
  const span = TRACE_WIDTH - PADDING_X * 2
  const positions: TracePosition[] = ordered.map((item, index) => ({
    node: item.node,
    depth: item.depth,
    x: count > 1 ? PADDING_X + (index / (count - 1)) * span : TRACE_WIDTH / 2,
    y: ORIGIN_Y + item.depth * ROW_GAP,
  }))
  const byId = new Map(positions.map((item) => [item.node.id, item]))

  const edges: TraceEdge[] = positions.flatMap(({ node, x, y }) =>
    ([node.left, node.right] as const).flatMap((child) => {
      const target = child && byId.get(child.id)
      if (!target) return []
      return [{ id: `${node.id}-${target.node.id}`, parentId: node.id, childId: target.node.id, x1: x, y1: y, x2: target.x, y2: target.y }]
    }),
  )
  return { positions, byId, edges, viewBox: { width: TRACE_WIDTH, height: Math.max(height, ORIGIN_Y * 2 + ROW_GAP) } }
}

export { NODE_RADIUS }

export type TraceFrame = {
  id: string
  label: string
  caption: string
  layout: TraceLayout
  activeId: string | null
  visitedIds: ReadonlySet<string>
  invalidId?: string | null
  collected?: number[]
}

// Turn an engine operation's steps into playable frames. Each step carries a snapshot tree; nodes keep their
// identities across frames so a reshape animates instead of snapping. `idPrefix` keeps frame ids unique when
// several step runs are concatenated into one trace (e.g. search then insert).
export function framesFromSteps(steps: readonly BstStep[], opening: TraceFrame, idPrefix = ''): TraceFrame[] {
  const frames: TraceFrame[] = [opening]
  const visited = new Set<string>(opening.visitedIds)
  const collected: number[] = [...(opening.collected ?? [])]
  steps.forEach((step, index) => {
    if (step.nodeId) visited.add(step.nodeId)
    if (step.kind === 'visit' && step.value !== undefined) collected.push(step.value)
    frames.push({
      id: `${idPrefix}step-${index}`,
      label: captionLabel(step),
      caption: step.message,
      layout: layoutTraceTree(step.tree),
      activeId: step.nodeId,
      visitedIds: new Set(visited),
      collected: collected.length ? [...collected] : undefined,
    })
  })
  return frames
}

// Finalize a frame sequence for playback: give every frame a unique, position-based id (so React keys never
// collide even when two step runs are concatenated) and pin one viewBox — the max width and height across the
// sequence — onto every frame, so the canvas never resizes between steps.
export function stabilizeFrames(frames: readonly TraceFrame[]): [TraceFrame, ...TraceFrame[]] {
  const width = Math.max(...frames.map((frame) => frame.layout.viewBox.width))
  const height = Math.max(...frames.map((frame) => frame.layout.viewBox.height))
  const stable = frames.map((frame, index) => ({
    ...frame,
    id: `frame-${index}`,
    layout: { ...frame.layout, viewBox: { width, height } },
  }))
  return stable as [TraceFrame, ...TraceFrame[]]
}

function captionLabel(step: BstStep): string {
  switch (step.kind) {
    case 'compare': return 'Compare'
    case 'visit': return 'Visit'
    case 'insert': return 'Insert'
    case 'delete': return 'Remove'
    case 'replace': return 'Copy successor'
    case 'found': return 'Found'
    case 'not-found': return 'Not found'
    case 'duplicate': return 'Duplicate'
    case 'traversal': return 'Result'
    default: return 'Step'
  }
}
