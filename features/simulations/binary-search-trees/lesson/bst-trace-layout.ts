import type { BstNode, BstStep, BstTree } from '@/features/simulations/binary-search-trees/engine/tree'

// Shared geometry for the embedded lesson traces. The playground diagram owns its own responsive layout;
// these figures use a fixed viewBox so the SVG scales with its container while keeping stable node positions.
export const TRACE_VIEWBOX = { width: 420, height: 210 } as const
const ROW_GAP = 52
const ORIGIN_Y = 30

export type TracePosition = { node: BstNode; x: number; y: number; depth: number }
export type TraceEdge = { id: string; parentId: string; childId: string; x1: number; y1: number; x2: number; y2: number }
export type TraceLayout = { positions: TracePosition[]; byId: Map<string, TracePosition>; edges: TraceEdge[] }

// Inorder index gives each node a horizontal slot; depth gives the row. This matches the playground's
// left-to-right ordering so a learner sees the same shape in the lesson and the Playground.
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
  const { width } = TRACE_VIEWBOX
  const padding = 34
  const span = width - padding * 2
  const positions: TracePosition[] = ordered.map((item, index) => ({
    node: item.node,
    depth: item.depth,
    x: count > 1 ? padding + (index / (count - 1)) * span : width / 2,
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
  return { positions, byId, edges }
}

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

// Turn an engine operation's steps into playable frames. Each step already carries a snapshot tree, so the
// layout is recomputed per frame and nodes keep their identities across frames for smooth transitions.
export function framesFromSteps(steps: readonly BstStep[], opening: TraceFrame): TraceFrame[] {
  const frames: TraceFrame[] = [opening]
  const visited = new Set<string>(opening.visitedIds)
  const collected: number[] = [...(opening.collected ?? [])]
  steps.forEach((step, index) => {
    if (step.nodeId) visited.add(step.nodeId)
    if (step.kind === 'visit' && step.value !== undefined) collected.push(step.value)
    frames.push({
      id: `step-${index}`,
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
