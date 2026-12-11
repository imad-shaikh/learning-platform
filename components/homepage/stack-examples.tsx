'use client'

import { useState } from 'react'
import { gradeAnswer, type ReviewQuestion } from '@/content/questions/types'
import { avlBalanceFactor, createAvl, insertAvl, type AvlNode } from '@/lib/binary-search-tree/avl'
import styles from './home-stack.module.css'

const example = insertAvl(createAvl([30, 20]), 10)
const unbalanced = example.steps.find((step) => step.kind === 'insert')!.tree.root!
const balanced = example.tree.root!

// The three-node example uses the prototype's coordinates; edges and values come from the engine.
function rotationDiagram(root: AvlNode) {
  const isBalanced = avlBalanceFactor(root) === 0
  const nodes = isBalanced ? [
    { node: root, x: 185, y: 58 },
    { node: root.left!, x: 100, y: 170 },
    { node: root.right!, x: 270, y: 170 },
  ] : [
    { node: root, x: 260, y: 42 },
    { node: root.left!, x: 185, y: 115 },
    { node: root.left!.left!, x: 110, y: 188 },
  ]

  return { nodes, isBalanced }
}

export function RotationExample() {
  const [rotated, setRotated] = useState(false)
  const root = rotated ? balanced : unbalanced
  const { nodes, isBalanced } = rotationDiagram(root)
  const factor = avlBalanceFactor(root)

  return (
    <div className={styles.object}>
      <svg viewBox="0 0 370 240" role="img" aria-label={isBalanced
        ? 'Balanced tree with 20 at the root and children 10 and 30'
        : 'Unbalanced tree with values 30, 20, and 10'}>
        <g className={styles.treeEdges} strokeWidth="2">
          {nodes.flatMap(({ node, x, y }) => nodes
            .filter(({ node: child }) => child === node.left || child === node.right)
            .map((child) => <line key={child.node.id} x1={x} y1={y} x2={child.x} y2={child.y} />))}
        </g>
        <g className={styles.treeNodes} strokeWidth="2">
          {nodes.map(({ node, x, y }) => <circle key={node.id} cx={x} cy={y} r="27" />)}
        </g>
        <g className={styles.treeLabels} textAnchor="middle" fontSize="17" fontFamily="monospace">
          {nodes.map(({ node, x, y }) => <text key={node.id} x={x} y={y + 6}>{node.value}</text>)}
        </g>
        {!isBalanced && <path d="M301 47Q333 121 246 133m9-9-9 9 13 4" fill="none" stroke="var(--stack-accent-text)" strokeWidth="2" />}
      </svg>
      <div className={styles.exampleActions}>
        <button type="button" className={styles.secondary} onClick={() => setRotated((value) => !value)}>
          {isBalanced ? 'Restore tree' : <>Rotate right <span aria-hidden="true">↻</span></>}
        </button>
      </div>
      <p className={styles.caption} aria-live="polite">
        Example: AVL trees · Height {root.height} · Balance factor {factor > 0 ? '+' : ''}{factor}.{isBalanced ? ' Order unchanged.' : ''}
      </p>
    </div>
  )
}

const question: ReviewQuestion = {
  id: 'homepage-stack-pop',
  prompt: 'What is returned by stk.pop()?',
  options: [{ id: 'A', label: '3' }, { id: 'B', label: '9' }, { id: 'C', label: '12' }],
  correctOptionId: 'C',
  explanation: 'The most recently pushed value is removed first.',
}

export function StackQuestion() {
  const [answer, setAnswer] = useState<string>()
  const result = answer ? gradeAnswer(question, answer) : undefined

  return (
    <div className={`${styles.object} ${styles.quiz}`}>
      <p className={styles.exampleLabel}>Example: stacks</p>
      <p className={styles.question} id="homepage-stack-question">What is returned by <code>stk.pop()</code>?</p>
      <pre className={styles.code}><code>{'stk = [3, 7, 9]\nstk.append(12)\nstk.pop()'}</code></pre>
      <div className={styles.choices} role="group" aria-labelledby="homepage-stack-question">
        {question.options.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === answer}
            data-result={id === answer ? (result?.correct ? 'correct' : 'incorrect') : undefined}
            onClick={() => setAnswer(id)}
          >
            {id}. {label}
          </button>
        ))}
      </div>
      <p className={styles.feedback} aria-live="polite">
        {result
          ? result.correct ? `Correct. ${result.explanation}` : 'Not quite. The most recent item is at the top of the stack. Try again.'
          : 'Choose an answer to check your understanding.'}
      </p>
    </div>
  )
}
