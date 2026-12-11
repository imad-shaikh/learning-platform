'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BstTreeDiagram } from '@/components/bst-tree-diagram'
import { VisualizerWorkspace } from '@/components/visualizer-workspace'
import { binarySearchTreeModule } from '@/lib/modules'
import {
  MAX_BST_NODES,
  createBst,
  chooseInsertionChallengeValue,
  findInsertionTarget,
  insertBst,
  planBstOperation,
  type BstDirection,
  type BstNode,
  type BstOperation,
  type BstOperationPlan,
  type BstTree,
} from '@/lib/binary-search-tree/tree'
import { loadModuleProgress, saveModuleProgress } from '@/lib/progress'

const presets = {
  empty: [],
  balanced: [50, 30, 70, 20, 40, 60, 80],
  skewed: [20, 30, 40, 50, 60, 70, 80],
} as const

type TreeSeed = { preset: keyof typeof presets } | { preset: 'custom'; values: number[] }
type Playback = { plan: BstOperationPlan; index: number; playing: boolean }
type Challenge = { value: number | null; feedback?: { message: string; correct: boolean } }

const traversalPseudocode = [
  'Start at the root.',
  'Return if the subtree is empty.',
  'For preorder, visit the node now.',
  'Traverse left, then visit the node for inorder.',
  'Traverse right, then visit the node for postorder.',
  'Return the visited values.',
]

function neighborPseudocode(operation: 'predecessor' | 'successor') {
  const subtree = operation === 'predecessor' ? 'left' : 'right'
  const opposite = subtree === 'left' ? 'right' : 'left'
  return [
    'Read the target and start at the root.',
    'Compare the target and follow the search path.',
    `When moving ${opposite}, save this node as the candidate.`,
    'If the search finds no target, report it absent.',
    `If the target has a ${subtree} child, enter that subtree.`,
    `Follow ${opposite} children to the subtree extreme.`,
    `Otherwise, use the saved ancestor if one exists.`,
    `Return the ${operation} or report that there is none.`,
  ]
}

const pseudocode: Record<BstOperation, string[]> = {
  insert: ['Start at the root.', 'If the tree is empty, create the root.', 'If equal, ignore the duplicate.', 'If smaller, move left.', 'If larger, move right.', 'Create a node at the empty link.'],
  search: ['Start at the root.', 'Compare at each node.', 'If equal, the search is complete.', 'If smaller, move left.', 'If larger, move right.', 'Return the matching node.', 'If no node remains, report absent.'],
  delete: ['Start at the root.', 'Compare the target with the current node.', 'If smaller, move left.', 'If larger, move right.', 'If absent, stop. Otherwise inspect its children.', 'For two children, find the smallest value on the right.', 'Copy the successor value into the target node.', 'Remove the target or successor and reconnect any child.'],
  minimum: ['Start at the root.', 'If the tree is empty, report no minimum.', 'Follow left children until there are no more.', 'Return the last node.'],
  maximum: ['Start at the root.', 'If the tree is empty, report no maximum.', 'Follow right children until there are no more.', 'Return the last node.'],
  predecessor: neighborPseudocode('predecessor'),
  successor: neighborPseudocode('successor'),
  inorder: traversalPseudocode,
  preorder: traversalPseudocode,
  postorder: traversalPseudocode,
  'level-order': ['Put the root in the first level.', 'If the tree is empty, stop.', 'Process levels from top to bottom.', 'Visit the current level in order, adding left then right children to the next level.', 'Continue with the next level.', 'Return the visited values.'],
}

const operationLabels: Record<BstOperation, string> = {
  insert: 'Insert',
  search: 'Search',
  delete: 'Delete',
  minimum: 'Minimum',
  maximum: 'Maximum',
  predecessor: 'Inorder predecessor',
  successor: 'Inorder successor',
  inorder: 'Inorder traversal',
  preorder: 'Preorder traversal',
  postorder: 'Postorder traversal',
  'level-order': 'Level-order traversal (BFS)',
}

const editOrSearch = (operation: BstOperation) => operation === 'insert' || operation === 'search' || operation === 'delete'
const needsValue = (operation: BstOperation) => editOrSearch(operation) || operation === 'predecessor' || operation === 'successor'
const initialFeedback = 'Choose an operation to see each comparison.'

function formatTraversal(operation: BstOperation, values?: number[]) {
  return values?.length ? `${operationLabels[operation]}: ${values.join(' → ')}` : null
}
function parseValues(raw: string) {
  const values = raw.split(',').map((part) => part.trim()).filter(Boolean)
  if (values.length > MAX_BST_NODES) return { error: `Use at most ${MAX_BST_NODES} values.` }
  const parsed = values.map(Number)
  if (parsed.some((value) => !Number.isInteger(value))) return { error: 'Use whole numbers separated by commas.' }
  if (new Set(parsed).size !== parsed.length) return { error: 'Values must be unique; duplicate inputs are not loaded.' }
  return { values: parsed }
}

export function BinarySearchTreePlayground() {
  const [tree, setTree] = useState<BstTree>(() => createBst(presets.balanced))
  const [seed, setSeed] = useState<TreeSeed>({ preset: 'balanced' })
  const [operation, setOperation] = useState<BstOperation>('insert')
  const [valueInput, setValueInput] = useState('65')
  const [initialValues, setInitialValues] = useState(presets.balanced.join(', '))
  const [playback, setPlayback] = useState<Playback | null>(null)
  const [speed, setSpeed] = useState('700')
  const [mode, setMode] = useState<'explore' | 'challenge'>('explore')
  const [challenge, setChallenge] = useState<Challenge>({ value: null })
  const [challengeComplete, setChallengeComplete] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [configurationError, setConfigurationError] = useState<string | null>(null)
  const [operationSummary, setOperationSummary] = useState(initialFeedback)
  const [reducedMotion, setReducedMotion] = useState(false)
  const newChallengeButton = useRef<HTMLButtonElement>(null)
  const resetChallengeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setChallengeComplete(loadModuleProgress(binarySearchTreeModule.id, window.localStorage).challengeComplete)
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const currentStep = playback?.plan.steps[playback.index]
  const displayTree = currentStep?.tree ?? tree
  const visitedNodeIds = useMemo(() => new Set(
    (playback?.plan.steps.slice(0, playback.index + 1) ?? []).flatMap(({ nodeId }) => nodeId ? [nodeId] : []),
  ), [playback])
  const traversalOutput = playback?.plan.values && formatTraversal(playback.plan.operation,
    playback.plan.steps.slice(0, playback.index + 1).flatMap(({ kind, value }) => kind === 'visit' && value !== undefined ? [value] : []),
  )
  const terminalTraversal = currentStep?.kind === 'traversal' ? traversalOutput : null

  const finishChallenge = () => {
    setChallengeComplete(true)
    const current = loadModuleProgress(binarySearchTreeModule.id, window.localStorage)
    saveModuleProgress(binarySearchTreeModule.id, { ...current, challengeComplete: true }, window.localStorage)
  }

  const advanceStep = useCallback(({ plan, index, playing }: Playback) => {
    if (index + 1 === plan.steps.length) {
      setTree(plan.finalTree)
      setOperationSummary(formatTraversal(plan.operation, plan.values) ?? plan.steps[index].message)
      setPlayback(null)
      return
    }
    setPlayback({ plan, index: index + 1, playing })
  }, [])

  useEffect(() => {
    if (!playback?.playing) return
    const timer = window.setTimeout(() => advanceStep(playback), reducedMotion ? 1 : Number(speed))
    return () => window.clearTimeout(timer)
  }, [playback, speed, reducedMotion, advanceStep])

  const resetToSeed = (nextSeed: TreeSeed, message = 'Tree reset. Choose an operation to begin.') => {
    const values = nextSeed.preset === 'custom' ? nextSeed.values : presets[nextSeed.preset]
    const nextTree = createBst(values)
    setPlayback(null)
    setTree(nextTree)
    setSeed(nextSeed)
    setInitialValues(values.join(', '))
    setOperationSummary(message)
    setValidationError(null)
    setConfigurationError(null)
    if (mode === 'challenge') setChallenge({ value: chooseInsertionChallengeValue(nextTree) })
    return nextTree
  }

  const runOperation = () => {
    setValidationError(null)
    const value = needsValue(operation) && valueInput.trim() ? Number(valueInput.trim()) : undefined
    if (needsValue(operation) && !Number.isInteger(value)) {
      setValidationError('Enter a whole number before running this operation.')
      return
    }
    const nextPlan = planBstOperation(tree, operation, value)
    if (nextPlan.steps.length === 0) {
      setOperationSummary('Enter a whole number to run this operation.')
      return
    }
    setPlayback({ plan: nextPlan, index: 0, playing: true })
  }

  const loadInitialValues = () => {
    const parsed = parseValues(initialValues)
    if (parsed.error) {
      setConfigurationError(parsed.error)
      return
    }
    const values = parsed.values ?? []
    resetToSeed({ preset: 'custom', values }, values.length ? 'Custom values loaded. Choose an operation to begin.' : 'Empty tree loaded.')
  }

  const startChallenge = () => {
    setPlayback(null)
    const nextTree = tree.root ? tree : resetToSeed({ preset: 'balanced' })
    setMode('challenge')
    setChallenge({ value: chooseInsertionChallengeValue(nextTree) })
    setOperationSummary(initialFeedback)
    setValidationError(null)
  }

  const chooseInsertionSlot = (parentId: string, direction: BstDirection) => {
    const { value } = challenge
    if (value === null || challenge.feedback?.correct) return
    const target = findInsertionTarget(tree, value)
    const parentValue = findNode(tree.root, target.parentId)?.value
    if (target.parentId !== parentId || target.direction !== direction) {
      setChallenge({ value, feedback: { correct: false, message: `Not quite. Compare ${value} with ${parentValue} and choose the ${target.direction} link.` } })
      return
    }
    const inserted = insertBst(tree, value)
    if (inserted.result !== 'inserted') return
    const message = `${value} belongs ${direction} of ${parentValue}.`
    // The answer buttons are removed on success. Keep keyboard focus in the challenge.
    const nextAction = inserted.tree.nodeCount < MAX_BST_NODES ? newChallengeButton : resetChallengeButton
    nextAction.current?.focus()
    setTree(inserted.tree)
    setChallenge({ value, feedback: { correct: true, message: `Correct. ${message}` } })
    setOperationSummary(`Inserted ${value} ${direction} of ${parentValue}.`)
    finishChallenge()
  }

  const canAnswer = mode === 'challenge' && challenge.value !== null && !challenge.feedback?.correct

  return (
    <VisualizerWorkspace title="Binary search trees" module={binarySearchTreeModule}>
      <div className="bst-config" role="group" aria-label="Tree configuration">
        <label className="bst-field"><span>Preset</span><select value={seed.preset} onChange={(event) => { const selected = event.target.value; if (selected !== 'custom') resetToSeed({ preset: selected as keyof typeof presets }) }}><option value="empty">Empty tree</option><option value="balanced">Balanced example</option><option value="skewed">Skewed example</option><option value="custom">Custom values</option></select></label>
        <label className="bst-field"><span>Custom values</span><input value={initialValues} onChange={(event) => setInitialValues(event.target.value)} placeholder="50, 30, 70" aria-describedby="bst-value-limit" aria-invalid={Boolean(configurationError)} /></label>
        <button type="button" className="button button-secondary" onClick={loadInitialValues}>Load values</button>
      </div>
      <p id="bst-value-limit" className="bst-input-note">Up to {MAX_BST_NODES} unique integers, separated by commas.</p>
      {configurationError ? <p className="bst-validation" role="alert">{configurationError}</p> : null}

      <div className="bst-mode-tabs" role="tablist" aria-label="BST activity mode">
        <button type="button" role="tab" aria-selected={mode === 'explore'} className={mode === 'explore' ? 'bst-mode-tab bst-mode-tab-active' : 'bst-mode-tab'} onClick={() => setMode('explore')}>Explore</button>
        <button type="button" role="tab" aria-selected={mode === 'challenge'} className={mode === 'challenge' ? 'bst-mode-tab bst-mode-tab-active' : 'bst-mode-tab'} onClick={startChallenge}>Challenge</button>
      </div>

      {mode === 'challenge' ? (
        <section className="bst-challenge-panel" aria-labelledby="bst-challenge-title">
          <div>
            <h2 id="bst-challenge-title">{challenge.feedback?.correct ? 'Insertion complete' : challenge.value === null ? 'Insertion challenge' : `Where should ${challenge.value} go?`}</h2>
            <p>{challenge.value === null
              ? (tree.root ? `The tree has ${MAX_BST_NODES} nodes. Reset it or load a smaller tree.` : 'Load a non-empty tree to choose an insertion link.')
              : challenge.feedback?.correct ? 'Choose a new value to try another insertion.' : 'Choose an empty link using the buttons below the tree.'}</p>
          </div>
          <div className="bst-challenge-actions"><button ref={newChallengeButton} type="button" className="button button-secondary" disabled={!tree.root || tree.nodeCount >= MAX_BST_NODES} onClick={() => setChallenge({ value: chooseInsertionChallengeValue(tree, challenge.value) })}>New value</button><button ref={resetChallengeButton} type="button" className="button button-quiet" onClick={() => resetToSeed({ preset: 'balanced' })}>Reset tree</button></div>
          {challenge.feedback ? <p className={challenge.feedback.correct ? 'bst-challenge-feedback bst-challenge-success' : 'bst-challenge-feedback'} role="status">{challenge.feedback.message}</p> : challengeComplete ? <p className="bst-challenge-feedback bst-challenge-success" role="status">Challenge complete in this browser.</p> : null}
        </section>
      ) : null}

      <section className="bst-tree-panel" aria-label="Tree visualization">
        <BstTreeDiagram tree={displayTree} activeNodeId={currentStep?.nodeId ?? null} visitedNodeIds={visitedNodeIds} challenge={canAnswer && challenge.value !== null ? { value: challenge.value, onSlotSelect: chooseInsertionSlot } : null} />
        {mode === 'explore' ? <p className="bst-tree-status" aria-live="polite">{terminalTraversal ?? currentStep?.message ?? operationSummary}</p> : null}
        {traversalOutput && !terminalTraversal ? <p className="bst-tree-status">{traversalOutput}</p> : null}
      </section>

      {mode === 'explore' ? <>
        <section className="bst-controls" aria-label="BST operation controls">
          <div className="bst-operation">
            <label className="bst-field"><span>Operation</span><select aria-label="Operation" value={operation} onChange={(event) => { if (playback) setOperationSummary('Operation canceled. Choose Run to start again.'); setPlayback(null); setOperation(event.target.value as BstOperation); setValidationError(null) }}>{Object.entries(operationLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            {needsValue(operation) ? <label className="bst-field bst-operation-value"><span>Value</span><input aria-label="Value" value={valueInput} onChange={(event) => setValueInput(event.target.value)} inputMode="numeric" aria-invalid={Boolean(validationError)} /></label> : null}
            <button type="button" className="button button-primary" aria-label={`Run ${operationLabels[operation].toLowerCase()}`} onClick={runOperation}>{editOrSearch(operation) ? `Run ${operation}` : 'Run'}</button>
          </div>
          <div className="bst-playback" role="group" aria-label="Playback">
            <button type="button" className="button button-secondary" onClick={() => setPlayback((current) => current && { ...current, playing: !current.playing })} disabled={!playback} aria-label={playback?.playing ? 'Pause operation' : 'Play operation'}>{playback?.playing ? 'Pause' : 'Play'}</button>
            <button type="button" className="button button-secondary" onClick={() => playback && advanceStep({ ...playback, playing: false })} disabled={!playback}>Step</button>
            <label className="bst-field bst-speed-field"><span>Speed</span><select value={speed} onChange={(event) => setSpeed(event.target.value)}><option value="1100">Slow</option><option value="700">Steady</option><option value="320">Fast</option></select></label>
            <button type="button" className="button button-quiet" onClick={() => resetToSeed(seed)}>Reset</button>
          </div>
          {validationError ? <p className="bst-validation" role="alert">{validationError}</p> : null}
        </section>
        <section className="bst-pseudocode" aria-labelledby="bst-pseudocode-title">
          <h2 id="bst-pseudocode-title">Pseudocode</h2>
          <ol>{pseudocode[operation].map((line, index) => <li key={line} aria-current={currentStep?.pseudocodeLine === index + 1 ? 'step' : undefined}><code>{line}</code></li>)}</ol>
        </section>
      </> : null}
    </VisualizerWorkspace>
  )
}

function findNode(node: BstNode | null, id: string | null): BstNode | null {
  if (!node || !id) return null
  if (node.id === id) return node
  return findNode(node.left, id) ?? findNode(node.right, id)
}
