import { createAvl, insertAvl } from '@/features/simulations/binary-search-trees/engine/avl'
import { createBst, findBstNode, type BstTree } from '@/features/simulations/binary-search-trees/engine/tree'
import { layoutTraceTree, type TraceFrame } from './bst-trace-layout'
import { TraceTree } from './bst-lesson-trace'
import styles from './bst-lesson-trace.module.css'

type Stage = { label: string; tree: BstTree; lifted: number; moved?: number }

function idOf(tree: BstTree, value: number) {
  const find = (node: BstTree['root']): string | null =>
    node ? node.value === value ? node.id : find(node.left) ?? find(node.right) : null
  return find(tree.root)!
}

function describe(node: BstTree['root']): string {
  if (!node) return 'empty'
  if (!node.left && !node.right) return String(node.value)
  return `${node.value} (left ${describe(node.left)}, right ${describe(node.right)})`
}

// Static comparisons of tree shapes. Each stage is one tree; there is no playback.
function Stages({ name, stages, width, caption }: { name: string; stages: readonly Stage[]; width: number; caption: string }) {
  const layouts = stages.map(({ tree }) => layoutTraceTree(tree, width))
  const height = Math.max(...layouts.map(({ viewBox }) => viewBox.height))
  return (
    <figure className={styles.diagram} data-testid={name}>
      <ol className={styles.stages} style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
        {stages.map((stage, index) => {
          const frame: TraceFrame = {
            id: stage.label, label: stage.label, caption: '', layout: { ...layouts[index], viewBox: { width, height } },
            activeId: idOf(stage.tree, stage.lifted),
            visitedIds: new Set(stage.moved === undefined ? [] : [idOf(stage.tree, stage.moved)]),
          }
          return (
            <li key={stage.label}>
              <strong>{stage.label}</strong>
              <TraceTree frame={frame} title={stage.label} description={`Tree: ${describe(stage.tree.root)}.`} />
            </li>
          )
        })}
      </ol>
      <figcaption className={styles.diagramCaption}>{caption}</figcaption>
    </figure>
  )
}

export function AvlRightRotationDiagram() {
  return <Stages name="avl-right-rotation" width={180} caption="20 moves up. 30 changes parent from 20 to 40." stages={[
    { label: 'Before', tree: createBst([40, 20, 10, 30]), lifted: 20, moved: 30 },
    { label: 'After', tree: createBst([20, 10, 40, 30]), lifted: 20, moved: 30 },
  ]} />
}

export function doubleRotationStages(): Stage[] {
  const steps = insertAvl(createAvl([30, 10]), 20).steps.flatMap((step) =>
    step.kind === 'insert' || step.kind === 'rotate' ? [step] : [])
  const labels = ['Insert 20', 'Left at 10', 'Right at 30']
  return steps.map((step, index) => ({ label: labels[index], tree: step.tree, lifted: findBstNode(step.tree.root, 'n3')!.value }))
}

export function AvlDoubleRotationDiagram() {
  return <Stages name="avl-double-rotation" width={140} caption="20 moves up once per rotation and ends at the root." stages={doubleRotationStages()} />
}
