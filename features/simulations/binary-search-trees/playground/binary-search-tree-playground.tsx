'use client'

import { browserProgressStorage } from '@/features/assessment/progress-storage'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BstTreeDiagram } from '@/features/simulations/binary-search-trees/playground/bst-tree-diagram'
import { SimulationStage } from '@/features/playground/simulation-stage'
import { TreeOperationToolbar, operationLabels, needsValue } from '@/features/simulations/binary-search-trees/playground/tree-operation-toolbar'
import './binary-search-tree-playground.css'
import { VisualizerWorkspace } from '@/features/playground/visualizer-workspace'
import type { VisualizerData } from '@/content/modules'
import { createAvl, type AvlTree } from '@/features/simulations/binary-search-trees/engine/avl'
import { avlPseudocode, planAvlPlayback, type TreePlaybackStep } from '@/features/simulations/binary-search-trees/engine/avl-playback'
import {
  MAX_BST_NODES,
  createBst,
  chooseInsertionChallengeValue,
  findBstNode,
  findInsertionTarget,
  planBstOperation,
  type BstDirection,
  type BstOperation,
  type BstOperationPlan,
  type BstTree,
} from '@/features/simulations/binary-search-trees/engine/tree'
import { loadModuleProgress, saveModuleProgress } from '@/features/assessment/progress'

const presets = {
  empty: { label: 'Empty tree', values: [] },
  balanced: { label: 'Balanced example', values: [50, 30, 70, 20, 40, 60, 80] },
  skewed: { label: 'Sorted input', values: [20, 30, 40, 50, 60, 70, 80] },
  ll: { label: 'LL rotation', values: [30, 20], nextValue: 10 },
  rr: { label: 'RR rotation', values: [10, 20], nextValue: 30 },
  lr: { label: 'LR rotation', values: [30, 10], nextValue: 20 },
  rl: { label: 'RL rotation', values: [10, 30], nextValue: 20 },
} as const

type TreeState = { type: 'bst'; tree: BstTree } | { type: 'avl'; tree: AvlTree }
type TreeSeed = { preset: keyof typeof presets } | { preset: 'custom'; values: number[] }
type TreePlan = Pick<BstOperationPlan, 'operation' | 'values'> & { steps: TreePlaybackStep[]; final: TreeState; summary?: string }
type Playback = { plan: TreePlan; index: number; playing: boolean }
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

const initialFeedback = 'Choose an operation to see each comparison.'

function planTreeOperation(state: TreeState, operation: BstOperation, value?: number): TreePlan {
  if (state.type === 'avl' && (operation === 'insert' || operation === 'delete')) {
    const { steps, finalTree, summary } = planAvlPlayback(state.tree, operation, value ?? Number.NaN)
    return { operation, steps, final: { type: 'avl', tree: finalTree }, summary }
  }

  const { steps, finalTree, values } = planBstOperation(state.tree, operation, value)
  // Existing lookup and traversal frames describe a read-only AVL tree.
  if (state.type === 'avl') return { operation, steps: steps.map((step) => ({ ...step, tree: state.tree })), final: state, values }
  return { operation, steps, final: { type: 'bst', tree: finalTree }, values }
}

function formatTraversal(operation: BstOperation, values?: number[]) {
  return values?.length ? `${operationLabels[operation]}: ${values.join(' → ')}` : null
}
function parseTreeValue(raw: string) {
  const text = raw.trim()
  if (!/^[+-]?[0-9]+$/.test(text)) return undefined
  const value = Number(text)
  return Number.isSafeInteger(value) ? value : undefined
}

function parseValues(raw: string) {
  const values = raw.split(',').map((part) => part.trim()).filter(Boolean)
  if (values.length > MAX_BST_NODES) return { error: `Use at most ${MAX_BST_NODES} values.` }
  const parsed: number[] = []
  for (const text of values) {
    const value = parseTreeValue(text)
    if (value === undefined) return { error: 'Use whole numbers within the safe integer range, separated by commas.' }
    parsed.push(value)
  }
  if (new Set(parsed).size !== parsed.length) return { error: 'Values must be unique; duplicate inputs are not loaded.' }
  return { values: parsed }
}

export function BinarySearchTreePlayground(data: VisualizerData) {
  const [state, setState] = useState<TreeState>(() => ({ type: 'bst', tree: createBst(presets.balanced.values) }))
  const { type: treeType, tree } = state
  const [seed, setSeed] = useState<TreeSeed>({ preset: 'balanced' })
  const [operation, setOperation] = useState<BstOperation>('insert')
  const [valueInput, setValueInput] = useState('65')
  const [initialValues, setInitialValues] = useState(presets.balanced.values.join(', '))
  const [playback, setPlayback] = useState<Playback | null>(null)
  const [speed, setSpeed] = useState('700')
  const [mode, setMode] = useState<'explore' | 'challenge'>('explore')
  const [challenge, setChallenge] = useState<Challenge>({ value: null })
  const [challengeComplete, setChallengeComplete] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [configurationError, setConfigurationError] = useState<string | null>(null)
  const [operationSummary, setOperationSummary] = useState(initialFeedback)
  // Keep native controls disabled until the initial browser preferences and tree mode are applied.
  const [reducedMotion, setReducedMotion] = useState<boolean | null>(null)
  const newChallengeButton = useRef<HTMLButtonElement>(null)
  const resetChallengeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setChallengeComplete(loadModuleProgress(data.module.id, browserProgressStorage()).challengeComplete)
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    if (new URLSearchParams(window.location.search).get('tree') === 'avl') {
      setState({ type: 'avl', tree: createAvl(presets.balanced.values) })
    }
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
  const tracedOperation = playback?.plan.operation ?? operation
  const pseudocodeLines = treeType === 'avl' && (tracedOperation === 'insert' || tracedOperation === 'delete') ? avlPseudocode[tracedOperation] : pseudocode[tracedOperation]

  const finishChallenge = () => {
    setChallengeComplete(true)
    const current = loadModuleProgress(data.module.id, browserProgressStorage())
    saveModuleProgress(data.module.id, { ...current, challengeComplete: true }, browserProgressStorage())
  }

  const advanceStep = useCallback(({ plan, index, playing }: Playback) => {
    if (index + 1 === plan.steps.length) {
      setState(plan.final)
      setOperationSummary(plan.summary ?? formatTraversal(plan.operation, plan.values) ?? plan.steps[index].message)
      setPlayback(null)
      return
    }
    setPlayback({ plan, index: index + 1, playing })
  }, [])

  useEffect(() => {
    if (!playback?.playing) return
    const timer = window.setTimeout(() => advanceStep(playback), reducedMotion && treeType === 'bst' ? 1 : Number(speed))
    return () => window.clearTimeout(timer)
  }, [playback, speed, reducedMotion, treeType, advanceStep])

  const resetToSeed = (nextSeed: TreeSeed, message = 'Tree reset. Choose an operation to begin.', nextType = treeType) => {
    const values = nextSeed.preset === 'custom' ? nextSeed.values : presets[nextSeed.preset].values
    const nextState: TreeState = nextType === 'avl' ? { type: 'avl', tree: createAvl(values) } : { type: 'bst', tree: createBst(values) }
    setPlayback(null)
    setState(nextState)
    setSeed(nextSeed)
    setInitialValues(values.join(', '))
    setOperationSummary(message)
    setValidationError(null)
    setConfigurationError(null)
    if (mode === 'challenge') setChallenge({ value: chooseInsertionChallengeValue(nextState.tree) })
    return nextState.tree
  }

  const selectPreset = (preset: keyof typeof presets) => {
    const example = presets[preset]
    if ('nextValue' in example) {
      setMode('explore')
      setOperation('insert')
      setValueInput(String(example.nextValue))
      resetToSeed({ preset }, `Run Insert with ${example.nextValue} to compare how the two tree types respond.`)
    } else {
      resetToSeed({ preset })
    }
  }

  const runOperation = () => {
    setValidationError(null)
    const value = needsValue(operation) ? parseTreeValue(valueInput) : undefined
    if (needsValue(operation) && value === undefined) {
      setValidationError('Enter a whole number within the safe integer range.')
      return
    }
    const nextPlan = planTreeOperation(state, operation, value)
    if (nextPlan.steps.length === 0) {
      setPlayback(null)
      setOperationSummary(nextPlan.summary ?? 'Enter a whole number to run this operation.')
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
    const parentValue = findBstNode(tree.root, target.parentId)?.value
    if (target.parentId !== parentId || target.direction !== direction) {
      setChallenge({ value, feedback: { correct: false, message: `Not quite. Compare ${value} with ${parentValue} and choose the ${target.direction} link.` } })
      return
    }
    const plan = planTreeOperation(state, 'insert', value)
    const inserted = plan.final.tree
    if (inserted.nodeCount === tree.nodeCount) return
    const rotated = plan.steps.some(({ kind }) => kind === 'rotate')
    const placement = `${value} starts ${direction} of ${parentValue}.`
    const message = rotated ? `${placement} Rotations restore AVL balance.` : placement
    // The answer buttons are removed on success. Keep keyboard focus in the challenge.
    const nextAction = inserted.nodeCount < MAX_BST_NODES ? newChallengeButton : resetChallengeButton
    nextAction.current?.focus()
    setState(plan.final)
    if (treeType === 'avl') setPlayback({ plan, index: 0, playing: true })
    setChallenge({ value, feedback: { correct: true, message: `Correct. ${message}` } })
    setOperationSummary(message)
    finishChallenge()
  }

  const lessonId = treeType === 'avl' ? data.module.companionLesson?.articleId : undefined
  const canAnswer = mode === 'challenge' && challenge.value !== null && !challenge.feedback?.correct

  return (
    <VisualizerWorkspace title="Binary search trees" {...data} lessonId={lessonId}>
      <SimulationStage
        toolbar={<fieldset className="bst-toolbar" aria-label="Tree controls" disabled={reducedMotion === null}>
          <div className="bst-config" role="group" aria-label="Tree configuration">
            <label className="bst-field"><span>Tree type</span><select value={treeType} aria-describedby="bst-switch-note" onChange={(event) => {
              const nextType = event.target.value as TreeState['type']
              const url = new URL(window.location.href)
              if (nextType === 'avl') url.searchParams.set('tree', nextType)
              else url.searchParams.delete('tree')
              window.history.replaceState(null, '', url)
              resetToSeed(seed, `${nextType === 'avl' ? 'AVL' : 'Standard BST'} reloaded from the same starting values.`, nextType)
            }}><option value="bst">Standard BST</option><option value="avl">AVL</option></select></label>
            <label className="bst-field"><span>Preset</span><select value={seed.preset} onChange={(event) => selectPreset(event.target.value as keyof typeof presets)}>
              {Object.entries(presets).map(([key, { label }]) => <option key={key} value={key}>{label}</option>)}
              <option value="custom" disabled>Custom values</option>
            </select></label>
            <label className="bst-field bst-config-values"><span>Custom values</span><input value={initialValues} onChange={(event) => setInitialValues(event.target.value)} placeholder="50, 30, 70" aria-describedby="bst-value-limit" aria-invalid={Boolean(configurationError)} /></label>
            <button type="button" className="button button-secondary" onClick={loadInitialValues}>Load values</button>
          </div>
          <div className="bst-config-notes">
            <p id="bst-switch-note" className="bst-input-note">Switching type resets to the loaded values.</p>
            <p id="bst-value-limit" className="bst-input-note">Up to {MAX_BST_NODES} unique integers, separated by commas.</p>
          </div>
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
              <div className="bst-challenge-actions"><button ref={newChallengeButton} type="button" className="button button-secondary" disabled={!tree.root || tree.nodeCount >= MAX_BST_NODES} onClick={() => { setPlayback(null); setChallenge({ value: chooseInsertionChallengeValue(tree, challenge.value) }) }}>New value</button><button ref={resetChallengeButton} type="button" className="button button-quiet" onClick={() => resetToSeed({ preset: 'balanced' })}>Reset tree</button></div>
            </section>
          ) : null}
          {mode === 'explore' && (
            <TreeOperationToolbar
              operation={operation}
              valueInput={valueInput}
              speed={speed}
              playing={playback?.playing}
              canPlay={Boolean(playback)}
              validationError={validationError}
              onOperationChange={(value) => {
                if (playback) setOperationSummary('Operation canceled. Choose Run to start again.')
                setPlayback(null)
                setOperation(value)
                setValidationError(null)
              }}
              onValueChange={setValueInput}
              onSpeedChange={setSpeed}
              onRun={runOperation}
              onToggle={() => setPlayback((current) => current && { ...current, playing: !current.playing })}
              onStep={() => playback && advanceStep({ ...playback, playing: false })}
              onReset={() => resetToSeed(seed)}
            />
          )}
        </fieldset>}
        inspector={<>
          {mode === 'explore' || (treeType === 'avl' && challenge.feedback?.correct) ? (
            <p className="bst-tree-status" aria-live="polite">{terminalTraversal ?? currentStep?.message ?? operationSummary}</p>
          ) : null}
          {traversalOutput && !terminalTraversal ? <p className="bst-tree-status">{traversalOutput}</p> : null}
          {mode === 'challenge' ? (
            <>{challenge.feedback ? <p className={challenge.feedback.correct ? 'bst-challenge-success' : undefined} role="status">{challenge.feedback.message}</p> : challengeComplete ? <p className="bst-challenge-success" role="status">Challenge complete in this browser.</p> : null}</>
          ) : (
            <section className="bst-pseudocode" aria-labelledby="bst-pseudocode-title">
              <h3 id="bst-pseudocode-title">Pseudocode</h3>
              <ol>{pseudocodeLines.map((line, index) => <li key={line} aria-current={currentStep?.pseudocodeLine === index + 1 ? 'step' : undefined}><code>{line}</code></li>)}</ol>
            </section>
          )}
        </>}
      >
        <section className="bst-tree-panel" aria-label="Tree visualization">
          <BstTreeDiagram tree={displayTree} activeNodeId={currentStep?.nodeId ?? null} visitedNodeIds={visitedNodeIds} showBalance={treeType === 'avl'} rotationPivotId={currentStep?.kind === 'rotate' ? currentStep.pivotId : undefined} challenge={canAnswer && challenge.value !== null ? { value: challenge.value, onSlotSelect: chooseInsertionSlot } : null} />
        </section>
      </SimulationStage>
    </VisualizerWorkspace>
  )
}
