import { deleteAvl, insertAvl, type AvlTree } from './avl'
import { findBstNode, MAX_BST_NODES, type BstStep } from './tree'

export type TreePlaybackStep = BstStep | (Omit<BstStep, 'kind'> & { kind: 'rotate'; pivotId: string })

const rebalancePseudocode = [
  'If the heavy child leans inward, rotate that child first.',
  'Rotate the unbalanced node away from its heavy side.',
]

export const avlPseudocode = {
  insert: [
    'Compare from the root. Follow the search path and stop for a duplicate.',
    'Insert at the empty link. Update heights toward the root.',
    ...rebalancePseudocode,
  ],
  delete: [
    'Compare from the root. Follow the search path and stop if absent.',
    'If the node has two children, find the smallest on the right.',
    'Remove the node, reconnect its replacement, and update heights.',
    ...rebalancePseudocode,
  ],
}

const rotationReasons = {
  LL: 'The left subtree was too tall.',
  RR: 'The right subtree was too tall.',
  LR: 'The left subtree was too tall and leaned right.',
  RL: 'The right subtree was too tall and leaned left.',
}

export function planAvlPlayback(tree: AvlTree, operation: 'insert' | 'delete', value: number) {
  if (operation === 'insert' && tree.nodeCount >= MAX_BST_NODES) {
    return { finalTree: tree, steps: [], summary: `The tree limit is ${MAX_BST_NODES} nodes.` }
  }

  const edit = operation === 'insert' ? insertAvl(tree, value) : deleteAvl(tree, value)
  const editLine = operation === 'insert' ? 2 : 3
  let frame = tree
  const steps = edit.steps.map((event): TreePlaybackStep => {
    if ('tree' in event) frame = event.tree
    switch (event.kind) {
      case 'compare': {
        const { nodeId, nodeValue, direction } = event
        const message = direction ? `Compare ${value} with ${nodeValue}. Move ${direction}.` : `Found ${value}.`
        return { kind: 'compare', nodeId, message, pseudocodeLine: 1, tree: frame }
      }
      case 'find-successor':
        return { kind: 'visit', nodeId: event.nodeId, message: `Visit ${event.value} on the way to the smallest node in the right subtree.`, pseudocodeLine: 2, tree: frame }
      case 'insert':
        return { kind: 'insert', nodeId: event.nodeId, message: `Inserted ${value}. Update heights toward the root.`, pseudocodeLine: editLine, tree: frame }
      case 'delete':
        return { kind: 'delete', nodeId: event.replacementId ?? null, message: `Removed ${value} and reconnected the remaining nodes.`, pseudocodeLine: editLine, tree: frame }
      case 'rotate': {
        const { pivotId, promotedId, rotationCase, direction } = event
        const pivot = findBstNode(frame.root, pivotId)?.value
        const promoted = findBstNode(frame.root, promotedId)?.value
        const inner = (rotationCase === 'LR' && direction === 'left') || (rotationCase === 'RL' && direction === 'right')
        const afterInner = !inner && (rotationCase === 'LR' || rotationCase === 'RL')
        const reason = afterInner ? 'The child is now aligned.' : rotationReasons[rotationCase]
        return {
          kind: 'rotate', nodeId: promotedId, pivotId, tree: frame, pseudocodeLine: editLine + (inner ? 1 : 2),
          message: `${rotationCase} case. ${reason} Rotate ${direction} at ${pivot} to lift ${promoted}${inner ? ' first' : ''}.`,
        }
      }
    }
  })
  const count = steps.filter(({ kind }) => kind === 'rotate').length
  const summary = edit.result === 'inserted' || edit.result === 'deleted'
    ? `${edit.result === 'inserted' ? 'Inserted' : 'Deleted'} ${value}. ${count ? `Balanced with ${count} ${count === 1 ? 'rotation' : 'rotations'}.` : 'No rotation needed.'}`
    : edit.result === 'duplicate' ? `${value} is already in the tree.`
    : edit.result === 'not-found' ? `${value} is not in the tree.` : 'Enter a whole number to run this operation.'
  return { finalTree: edit.tree, steps, summary }
}
