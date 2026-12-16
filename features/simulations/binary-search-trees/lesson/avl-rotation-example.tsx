'use client'

import { useId } from 'react'
import { LessonAnimation } from '../../../../components/lesson-animation'
import { avlBalanceFactor, createAvl, insertAvl, type AvlNode } from '@/features/simulations/binary-search-trees/engine/avl'
import styles from './avl-rotation-example.module.css'

function layoutTree(root: AvlNode, rowGap: number) {
  const nodes: { node: AvlNode; x: number; y: number }[] = []

  function place(node: AvlNode, x: number, y: number) {
    nodes.push({ node, x, y })
    if (node.left) place(node.left, x - 50, y + rowGap)
    if (node.right) place(node.right, x + 50, y + rowGap)
  }

  // Use the lesson prototype's origin and spacing with the engine's child links.
  place(root, 300, 35)
  nodes.sort((first, second) => first.node.value - second.node.value)
  const byId = new Map(nodes.map((position) => [position.node.id, position]))
  const edges = nodes.flatMap((parent) =>
    (['left', 'right'] as const).flatMap((side) => {
      const child = parent.node[side]
      if (!child) return []
      const target = byId.get(child.id)!
      // Keep the path's endpoint order when the rotation reverses the link.
      const [from, to] = side === 'left' ? [target, parent] : [parent, target]
      return [{
        id: `${from.node.id}-${to.node.id}`,
        path: `M ${from.x} ${from.y} L ${to.x} ${to.y}`,
        parentId: parent.node.id,
        childId: child.id,
        description: `${child.value} is the ${side} child of ${parent.node.value}.`,
      }]
    }),
  )
  return { nodes, edges, description: `Root ${root.value}. ${edges.map((edge) => edge.description).join(' ')}` }
}

function createFrames() {
  const insertion = insertAvl(createAvl([10, 20]), 30)
  const before = insertion.steps.find((step) => step.kind === 'insert')?.tree.root
  const rotation = insertion.steps.find((step) => step.kind === 'rotate')
  const after = insertion.tree.root

  if (!before || !rotation?.tree.root || !after || rotation.rotationCase !== 'RR' || rotation.direction !== 'left') {
    throw new Error('Expected one left rotation for the AVL RR worked example.')
  }

  return [
    {
      id: 'before-rotation',
      label: 'Before rotation',
      caption: `The tree leans right. The root has balance ${String(avlBalanceFactor(before)).replace('-', '−')}.`,
      promotedId: null,
      ...layoutTree(before, 50),
    },
    {
      id: 'rotate-left',
      label: 'Rotate left',
      caption: `Promote ${after.value} and move ${before.value} to its left. The keys remain in sorted order.`,
      promotedId: rotation.promotedId,
      ...layoutTree(rotation.tree.root, 53),
    },
    {
      id: 'balanced',
      label: 'Balanced',
      caption: `${after.value} is the root. Both children have height 1, so the root has balance ${avlBalanceFactor(after)}.`,
      promotedId: rotation.promotedId,
      ...layoutTree(after, 53),
    },
  ] as const
}

const frames = createFrames()

function RotationTree({ frame }: { frame: (typeof frames)[number] }) {
  const id = useId()
  return (
    <svg
        className={styles.tree}
        viewBox="100 0 400 170"
        role="img"
        aria-labelledby={`${id}-tree-title`}
        aria-describedby={`${id}-tree-description`}
      >
        <title id={`${id}-tree-title`}>AVL tree rotation</title>
        <desc id={`${id}-tree-description`}>{frame.description}</desc>
        <g aria-hidden="true">
          {frame.edges.map(({ id: edgeId, path, parentId, childId }) => (
            <path
              key={edgeId}
              className={styles.edge}
              d={path}
              style={{ d: `path("${path}")` }}
              data-parent-id={parentId}
              data-child-id={childId}
            />
          ))}
          {frame.nodes.map(({ node, x, y }) => (
            <g
              key={node.id}
              className={styles.node}
              style={{ transform: `translate(${x}px, ${y}px)` }}
              data-node-id={node.id}
              data-node-value={node.value}
              data-promoted={node.id === frame.promotedId}
            >
              <circle r="20" />
              <text>{node.value}</text>
            </g>
          ))}
        </g>
      </svg>
  )
}

export function AvlRotationExample() {
  return <LessonAnimation<(typeof frames)[number]> title="Worked example · RR rotation" frames={frames}
    testId="avl-rotation-example" draw={(frame) => <RotationTree frame={frame} />} />
}
