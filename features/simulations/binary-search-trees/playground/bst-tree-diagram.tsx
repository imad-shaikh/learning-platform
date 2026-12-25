import { useEffect, useMemo, useRef, useState } from 'react'
import { avlBalanceFactor, type AvlNode } from '@/features/simulations/binary-search-trees/engine/avl'
import { getInsertionSlots, type BstDirection, type BstNode, type BstTree } from '@/features/simulations/binary-search-trees/engine/tree'

const canvasArrowOffsets = {
  ArrowLeft: [-40, 0],
  ArrowRight: [40, 0],
  ArrowUp: [0, -40],
  ArrowDown: [0, 40],
} as const

function layoutTree(tree: BstTree, workspaceWidth: number, showBalance: boolean) {
  const nodes: { node: BstNode; depth: number }[] = []
  const visit = (node: BstNode | null, depth: number) => {
    if (!node) return
    visit(node.left, depth + 1)
    nodes.push({ node, depth })
    visit(node.right, depth + 1)
  }
  visit(tree.root, 0)
  const compact = workspaceWidth < 480
  const diameter = compact ? 34 : 42
  const labelWidth = (value: number) => Math.max(diameter, String(value).length * 8 + 14)
  const nodeWidth = Math.max(diameter, ...nodes.map(({ node }) => labelWidth(node.value)))
  const depth = Math.max(0, ...nodes.map((item) => item.depth))
  const rowGap = depth > 4 ? 49 : compact ? 55 : 72
  const padding = nodeWidth / 2 + 8
  // Nodes at the same depth have at least one ancestor's column between them.
  const minWidth = padding * 2 + Math.max(0, nodes.length - 1) * (nodeWidth / 2 + 5)
  const width = Math.max(workspaceWidth, minWidth)
  const height = Math.max(depth * rowGap + 68, compact ? 204 : 280)
  const preferredSpan = showBalance ? Math.min(640, Math.max(0, nodes.length - 1) * 110) : 640
  const span = Math.min(width - padding * 2, Math.max(preferredSpan, minWidth - padding * 2))
  const positions = nodes.map((item, index) => ({
    ...item,
    x: width / 2 + (nodes.length > 1 ? (index / (nodes.length - 1) - 0.5) * span : 0),
    y: (height - depth * rowGap) / 2 + item.depth * rowGap,
    width: labelWidth(item.node.value),
  }))
  return { positions, byId: new Map(positions.map((item) => [item.node.id, item])), width, height, depth, diameter }
}

function isAvlNode(node: BstNode): node is AvlNode {
  return 'height' in node
}

export function BstTreeDiagram({ tree, activeNodeId, visitedNodeIds, challenge, showBalance, rotationPivotId }: {
  tree: BstTree
  activeNodeId: string | null
  visitedNodeIds: ReadonlySet<string>
  challenge: { value: number; onSlotSelect: (parentId: string, direction: BstDirection) => void } | null
  showBalance: boolean
  rotationPivotId?: string
}) {
  const viewport = useRef<HTMLDivElement>(null)
  const activeNode = useRef<SVGGElement>(null)
  const [width, setWidth] = useState(300)
  const [zoom, setZoom] = useState<'fit' | 1 | 1.5>('fit')
  const layout = useMemo(() => layoutTree(tree, width, showBalance), [tree, width, showBalance])
  const maxHeight = width < 480 ? 370 : 430
  const fitScale = Math.min(1, width / layout.width, maxHeight / layout.height)
  const needsZoom = fitScale < 1
  const scale = needsZoom && zoom !== 'fit' ? zoom : fitScale
  const scrollable = needsZoom && zoom !== 'fit'
  const slots = challenge ? getInsertionSlots(tree) : []

  useEffect(() => {
    const element = viewport.current
    if (!element) return
    const measure = () => setWidth(Math.max(1, element.clientWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const element = viewport.current
    if (!element || !scrollable) return
    const node = activeNode.current?.getBoundingClientRect()
    if (!node) return
    const bounds = element.getBoundingClientRect()
    if (node.left >= bounds.left && node.right <= bounds.left + element.clientWidth &&
        node.top >= bounds.top && node.bottom <= bounds.top + element.clientHeight) return
    element.scrollBy(node.left + node.width / 2 - bounds.left - element.clientWidth / 2,
      node.top + node.height / 2 - bounds.top - element.clientHeight / 2)
  }, [activeNodeId, scrollable, scale, width])

  return (
    <>
      <div className="bst-canvas-toolbar">
        <div className="bst-tree-stats"><span>Height <strong>{tree.root ? layout.depth + 1 : 0}</strong></span><span>Nodes <strong>{tree.nodeCount}</strong></span>{showBalance ? <span>Node labels: height · balance (left − right)</span> : null}</div>
        {needsZoom ? <div className="bst-zoom" role="group" aria-label="Tree zoom">
          <button type="button" aria-pressed={zoom === 'fit'} onClick={() => setZoom('fit')}>Fit</button>
          <button type="button" aria-pressed={zoom === 1} onClick={() => setZoom(1)}>100%</button>
          <button type="button" aria-pressed={zoom === 1.5} onClick={() => setZoom(1.5)}>150%</button>
        </div> : null}
      </div>
      <div className={`bst-tree-viewport${scrollable ? ' bst-tree-scrollable' : ''}`} ref={viewport}
        style={scrollable ? { maxHeight } : undefined} role="region" aria-label="Tree canvas"
        tabIndex={scrollable ? 0 : undefined}
        onKeyDown={scrollable ? (event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          const offset = canvasArrowOffsets[event.key as keyof typeof canvasArrowOffsets]
          if (!offset) return
          event.preventDefault()
          event.currentTarget.scrollBy(offset[0], offset[1])
        } : undefined}>
        {tree.root ? (
          <svg className={`bst-tree-canvas${rotationPivotId ? ' bst-tree-canvas-rotating' : ''}`} viewBox={`0 0 ${layout.width} ${layout.height}`}
            width={Math.floor(layout.width * scale)} height={Math.floor(layout.height * scale)}
            aria-label={`${showBalance ? 'AVL tree' : 'Binary search tree'} with ${tree.nodeCount} nodes`}>
            {/* Edges keyed by the stable parent-child pair so an edge animates its endpoints instead of being
               torn down and rebuilt when the tree reshapes. */}
            <g aria-hidden="true" className="bst-tree-edges">
              {layout.positions.flatMap(({ node, x, y }) => [node.left, node.right].map((child) => {
                const target = child && layout.byId.get(child.id)
                return target ? <line key={`${node.id}-${target.node.id}`} x1={x} y1={y} x2={target.x} y2={target.y} /> : null
              }))}
            </g>
            {layout.positions.map(({ node, x, y, width: nodeWidth }) => {
              const active = node.id === activeNodeId
              const visited = visitedNodeIds.has(node.id)
              const radius = layout.diameter / 2
              const balance = showBalance && isAvlNode(node) ? { height: node.height, factor: avlBalanceFactor(node) } : null
              const rotatingPivot = rotationPivotId === node.id
              const label = `Node ${node.value}${balance ? `, height ${balance.height}, balance factor ${balance.factor}` : ''}`
              // Every node — BST and AVL — is positioned by a transform on its group so a coordinate change
              // animates (CSS transition) instead of jumping. Shapes draw at the local origin.
              return (
                <g key={node.id} ref={active ? activeNode : undefined} data-node-id={node.id}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className={`bst-node${active ? ' bst-node-active' : ''}${visited ? ' bst-node-visited' : ''}${rotatingPivot ? ' bst-node-rotating-pivot' : ''}${balance && Math.abs(balance.factor) > 1 ? ' bst-node-unbalanced' : ''}`}
                  aria-label={`${label}${active ? ', current step' : ''}${rotatingPivot ? ', rotation pivot' : ''}`} role="img">
                  <title>{balance ? label : node.value}</title>
                  <rect x={-nodeWidth / 2} y={-radius} width={nodeWidth} height={layout.diameter} rx={radius} />
                  <text x={0} y={balance ? -6 : 0} textAnchor="middle" dominantBaseline="central">{node.value}</text>
                  {balance ? <text className="bst-node-metadata" x={0} y={7} textAnchor="middle" dominantBaseline="central" aria-hidden="true">{balance.height} · {balance.factor}</text> : null}
                </g>
              )
            })}
          </svg>
        ) : <p className="bst-empty">The tree is empty. Insert a value to create the root.</p>}
      </div>
      {challenge ? <div className="bst-slot-list" role="group" aria-label={`Choose an empty link for ${challenge.value}`}>
        {slots.map((slot) => {
          const parent = layout.byId.get(slot.parentId)
          if (!parent) return null
          const label = `Place ${challenge.value} ${slot.direction} of ${parent.node.value}`
          return <button key={`${slot.parentId}-${slot.direction}`} type="button" className="bst-insertion-slot" onClick={() => challenge.onSlotSelect(slot.parentId, slot.direction)} aria-label={label}><span aria-hidden="true">{slot.direction === 'left' ? '↙' : '↘'}</span><span>{slot.direction} of {parent.node.value}</span></button>
        })}
      </div> : null}
    </>
  )
}
