'use client'

import { avlBalanceFactor, createAvl, deleteAvl, type AvlNode, type AvlTree } from '@/features/simulations/binary-search-trees/engine/avl'
import { findBstNode } from '@/features/simulations/binary-search-trees/engine/tree'
import { layoutTraceTree, stabilizeFrames, type TraceFrame } from './bst-trace-layout'
import { VariantSelector, type Variant } from './bst-lesson-trace'

const signed = (value: number) => value > 0 ? `+${value}` : String(value).replace('-', '−')

// Every tree, rotation and balance factor below comes from the AVL engine. Only the wording is local.
export function avlDeletionFrames(seed: readonly number[], target: number): [TraceFrame, ...TraceFrame[]] {
  const start = createAvl(seed)
  const edits = deleteAvl(start, target).steps.flatMap((step) => step.kind === 'delete' || step.kind === 'rotate' ? [step] : [])
  const node = (tree: AvlTree, id: string) => findBstNode(tree.root, id) as AvlNode
  const unbalanced = (tree: AvlTree, index: number) => {
    const next = edits[index]
    if (next?.kind !== 'rotate') return { id: null, note: ' Every node is balanced.' }
    const pivot = node(tree, next.pivotId)
    const balance = avlBalanceFactor(pivot)
    const child = (balance > 0 ? pivot.left : pivot.right)!
    return { id: pivot.id, note: ` ${pivot.value} is ${signed(balance)} and its heavy child ${child.value} is ${signed(avlBalanceFactor(child))}: ${next.rotationCase}.` }
  }
  const frame = (tree: AvlTree, label: string, caption: string, activeId: string | null, invalidId: string | null): TraceFrame =>
    ({ id: label, label, caption, layout: layoutTraceTree(tree), activeId, visitedIds: new Set(), invalidId })

  const frames = [frame(start, `Delete ${target}`, `The tree is balanced. Remove ${target}.`, findId(start, target), null)]
  let before = start
  edits.forEach((step, index) => {
    const next = unbalanced(step.tree, index + 1)
    if (step.kind === 'delete') {
      frames.push(frame(step.tree, 'Remove', `${target} is gone.${next.note}`, step.replacementId ?? null, next.id))
    } else {
      const pivot = node(before, step.pivotId).value
      const promoted = node(before, step.promotedId).value
      frames.push(frame(step.tree, `Rotate ${step.direction} at ${pivot}`, `${promoted} moves up.${next.note}`, step.promotedId, next.id))
    }
    before = step.tree
  })
  return stabilizeFrames(frames)
}

function findId(tree: AvlTree, value: number) {
  let current = tree.root
  while (current && current.value !== value) current = value < current.value ? current.left : current.right
  return current?.id ?? null
}

const variants: [Variant, ...Variant[]] = [
  { id: 'single', label: 'Single rotation', title: 'One repair', testId: 'avl-trace-delete-single', frames: avlDeletionFrames([40, 20, 50, 10, 30], 50) },
  { id: 'multiple', label: 'Multiple rotations', title: 'Repairs at two ancestors', testId: 'avl-trace-delete-multiple', frames: avlDeletionFrames([4, 6, 5, 8, 2, 10, 12, 7, 3, 1, 9, 11], 4) },
]

export function AvlDeletionTrace() {
  return <VariantSelector group="avl-deletion" label="Deletion case" variants={variants} />
}
