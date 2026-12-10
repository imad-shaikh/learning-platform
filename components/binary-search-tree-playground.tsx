'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { VisualizerWorkspace } from '@/components/visualizer-workspace'
import { binarySearchTreeModule } from '@/lib/modules'
import {
  MAX_BST_NODES,
  createBst,
  emptyBst,
  findInsertionTarget,
  getInsertionSlots,
  insertBst,
  planBstOperation,
  type BstDirection,
  type BstNode,
  type BstOperation,
  type BstOperationPlan,
  type BstStep,
  type BstTree,
} from '@/lib/binary-search-tree/tree'
import { loadModuleProgress, saveModuleProgress } from '@/lib/progress'

const presets = {
  empty: [],
  balanced: [50, 30, 70, 20, 40, 60, 80],
  skewed: [20, 30, 40, 50, 60, 70, 80],
} as const

type PresetKey = keyof typeof presets | 'custom'

const traversalPseudocode = [
  'Start at the root.',
  'Return if the subtree is empty.',
  'For preorder, visit the node now.',
  'Traverse left, then visit the node for inorder.',
  'Traverse right, then visit the node for postorder.',
  'Return the visited values.',
]

const pseudocode: Record<BstOperation, string[]> = {
  insert: ['Start at the root.', 'If the tree is empty, create the root.', 'If equal, ignore the duplicate.', 'If smaller, move left.', 'If larger, move right.', 'Create a node at the empty link.'],
  search: ['Start at the root.', 'Compare at each node.', 'If equal, the search is complete.', 'If smaller, move left.', 'If larger, move right.', 'Return the matching node.', 'If no node remains, report absent.'],
  delete: ['Start at the root.', 'Compare the target with the current node.', 'If smaller, move left.', 'If larger, move right.', 'If absent, stop. Otherwise inspect its children.', 'For two children, find the smallest value on the right.', 'Copy the successor value into the target node.', 'Remove the target or successor and reconnect any child.'],
  inorder: traversalPseudocode,
  preorder: traversalPseudocode,
  postorder: traversalPseudocode,
}

const operationLabels: Record<BstOperation, string> = {
  insert: 'Insert',
  search: 'Search',
  delete: 'Delete',
  inorder: 'Inorder traversal',
  preorder: 'Preorder traversal',
  postorder: 'Postorder traversal',
}

const needsValue = (operation: BstOperation) => operation === 'insert' || operation === 'search' || operation === 'delete'
const canvasArrowOffsets = {
  ArrowLeft: [-40, 0],
  ArrowRight: [40, 0],
  ArrowUp: [0, -40],
  ArrowDown: [0, 40],
} as const

function parseValues(raw: string) {
  const values = raw.split(',').map((part) => part.trim()).filter(Boolean)
  if (values.length > MAX_BST_NODES) return { error: `Use at most ${MAX_BST_NODES} values.` }
  const parsed = values.map(Number)
  if (parsed.some((value) => !Number.isInteger(value))) return { error: 'Use whole numbers separated by commas.' }
  if (new Set(parsed).size !== parsed.length) return { error: 'Values must be unique; duplicate inputs are not loaded.' }
  return { values: parsed }
}

function layoutTree(tree: BstTree, workspaceWidth: number) {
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
  const span = Math.min(width - padding * 2, Math.max(640, minWidth - padding * 2))
  const positions = nodes.map((item, index) => ({
    ...item,
    x: width / 2 + (nodes.length > 1 ? (index / (nodes.length - 1) - 0.5) * span : 0),
    y: (height - depth * rowGap) / 2 + item.depth * rowGap,
    width: labelWidth(item.node.value),
  }))
  return { positions, byId: new Map(positions.map((item) => [item.node.id, item])), width, height, depth, diameter }
}

function TreeDiagram({ tree, activeNodeId, visitedNodeIds, challenge, targetValue, onSlotSelect }: { tree: BstTree; activeNodeId: string | null; visitedNodeIds: Set<string>; challenge?: boolean; targetValue?: number; onSlotSelect?: (parentId: string, direction: BstDirection) => void }) {
  const viewport = useRef<HTMLDivElement>(null)
  const activeNode = useRef<SVGGElement>(null)
  const [width, setWidth] = useState(300)
  const [zoom, setZoom] = useState<'fit' | 1 | 1.5>('fit')
  const layout = useMemo(() => layoutTree(tree, width), [tree, width])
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
        <div className="bst-tree-stats"><span>Height <strong>{tree.root ? layout.depth + 1 : 0}</strong></span><span>Nodes <strong>{tree.nodeCount}</strong></span></div>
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
          <svg className="bst-tree-canvas" viewBox={`0 0 ${layout.width} ${layout.height}`}
            width={Math.floor(layout.width * scale)} height={Math.floor(layout.height * scale)}
            aria-label={`Binary search tree with ${tree.nodeCount} nodes`}>
            <g aria-hidden="true" className="bst-tree-edges">
              {layout.positions.flatMap(({ node, x, y }) => [node.left, node.right].map((child) => {
                const target = child && layout.byId.get(child.id)
                return target ? <line key={target.node.id} x1={x} y1={y} x2={target.x} y2={target.y} /> : null
              }))}
            </g>
            {layout.positions.map(({ node, x, y, width: nodeWidth }) => {
              const active = node.id === activeNodeId
              const visited = visitedNodeIds.has(node.id)
              const radius = layout.diameter / 2
              return (
                <g key={node.id} ref={active ? activeNode : undefined}
                  className={`bst-node${active ? ' bst-node-active' : ''}${visited ? ' bst-node-visited' : ''}`}
                  aria-label={`Node ${node.value}${active ? ', current step' : ''}`} role="img">
                  <title>{node.value}</title>
                  <rect x={x - nodeWidth / 2} y={y - radius} width={nodeWidth} height={layout.diameter} rx={radius} />
                  <text x={x} y={y} textAnchor="middle" dominantBaseline="central">{node.value}</text>
                </g>
              )
            })}
          </svg>
        ) : <p className="bst-empty">The tree is empty. Insert a value to create the root.</p>}
      </div>
      {challenge ? <div className="bst-slot-list" role="group" aria-label={`Choose an empty link for ${targetValue}`}>
        {slots.map((slot) => {
          const parent = layout.byId.get(slot.parentId)
          if (!parent) return null
          const label = `Place ${targetValue} ${slot.direction} of ${parent.node.value}`
          return <button key={`${slot.parentId}-${slot.direction}`} type="button" className="bst-insertion-slot" onClick={() => onSlotSelect?.(slot.parentId, slot.direction)} aria-label={label}><span aria-hidden="true">{slot.direction === 'left' ? '↙' : '↘'}</span><span>{slot.direction} of {parent.node.value}</span></button>
        })}
      </div> : null}
    </>
  )
}

export function BinarySearchTreePlayground() {
  const [tree, setTree] = useState<BstTree>(() => createBst(presets.balanced))
  const [preset, setPreset] = useState<PresetKey>('balanced')
  const [operation, setOperation] = useState<BstOperation>('insert')
  const [valueInput, setValueInput] = useState('65')
  const [initialValues, setInitialValues] = useState(presets.balanced.join(', '))
  const [customValues, setCustomValues] = useState<number[]>([...presets.balanced])
  const [plan, setPlan] = useState<BstOperationPlan | null>(null)
  const [stepIndex, setStepIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState('700')
  const [mode, setMode] = useState<'explore' | 'challenge'>('explore')
  const [challengeTarget, setChallengeTarget] = useState(65)
  const [challengeFeedback, setChallengeFeedback] = useState<string | null>(null)
  const [challengeComplete, setChallengeComplete] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [configurationError, setConfigurationError] = useState<string | null>(null)
  const [operationSummary, setOperationSummary] = useState('Choose an operation to see each comparison.')
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    setChallengeComplete(loadModuleProgress(binarySearchTreeModule.id, window.localStorage).challengeComplete)
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const displayTree = plan?.steps[stepIndex]?.tree ?? tree
  const currentStep: BstStep | undefined = plan?.steps[stepIndex]
  const visitedNodeIds = useMemo(() => new Set((plan?.steps.slice(0, stepIndex + 1) ?? []).map((step) => step.nodeId).filter((id): id is string => Boolean(id))), [plan, stepIndex])
  const traversalOutput = plan?.values?.join(' → ')

  const cancelPlan = () => {
    setPlaying(false)
    setPlan(null)
    setStepIndex(0)
  }

  const finishChallenge = () => {
    setChallengeComplete(true)
    const current = loadModuleProgress(binarySearchTreeModule.id, window.localStorage)
    saveModuleProgress(binarySearchTreeModule.id, { ...current, challengeComplete: true }, window.localStorage)
  }

  const advanceStep = () => {
    if (!plan) return
    if (stepIndex + 1 >= plan.steps.length) {
      setTree(plan.finalTree)
      setOperationSummary(plan.steps[plan.steps.length - 1]?.message ?? 'Operation complete.')
      setPlaying(false)
      setPlan(null)
      setStepIndex(0)
      return
    }
    setStepIndex((current) => current + 1)
  }

  useEffect(() => {
    if (!playing || !plan) return
    const timer = window.setTimeout(advanceStep, reducedMotion ? 1 : Number(speed))
    return () => window.clearTimeout(timer)
  }, [playing, plan, stepIndex, speed, reducedMotion])

  const resetToTree = (nextTree: BstTree, nextPreset: PresetKey, nextCustomValues = customValues) => {
    cancelPlan()
    setTree(nextTree)
    setPreset(nextPreset)
    if (nextPreset === 'custom') {
      setCustomValues(nextCustomValues)
      setInitialValues(nextCustomValues.join(', '))
    } else {
      setInitialValues(nextPreset === 'empty' ? '' : nextTree.root ? valuesInOrder(nextTree.root).join(', ') : '')
    }
    setOperationSummary('Tree reset. Choose an operation to begin.')
    setValidationError(null)
    setConfigurationError(null)
    setChallengeFeedback(null)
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
    setPlan(nextPlan)
    setStepIndex(0)
    setPlaying(true)
    setOperationSummary(nextPlan.steps[0].message)
  }

  const loadInitialValues = () => {
    const parsed = parseValues(initialValues)
    if (parsed.error) {
      setConfigurationError(parsed.error)
      return
    }
    resetToTree(createBst(parsed.values ?? []), 'custom', parsed.values ?? [])
    setOperationSummary(parsed.values?.length ? 'Custom values loaded. Choose an operation to begin.' : 'Empty tree loaded.')
  }

  const startChallenge = () => {
    cancelPlan()
    const nextTree = tree.nodeCount === 0 ? createBst(presets.balanced) : tree
    if (tree.nodeCount === 0) setTree(nextTree)
    setMode('challenge')
    setChallengeTarget(nextTree.root?.value === 50 ? 65 : nextTree.root ? nextTree.root.value + 1 : 65)
    setChallengeFeedback(null)
    setValidationError(null)
  }

  const chooseInsertionSlot = (parentId: string, direction: BstDirection) => {
    const target = findInsertionTarget(tree, challengeTarget)
    if (target.blockedByLimit) {
      setChallengeFeedback(`The tree already has ${MAX_BST_NODES} nodes. Reset it before trying another challenge.`)
      return
    }
    if (target.duplicate) {
      setChallengeFeedback('That value is already present. Choose a different challenge value.')
      return
    }
    if (target.parentId !== parentId || target.direction !== direction) {
      const parent = findNode(tree.root, target.parentId)
      setChallengeFeedback(`Not quite. Compare ${challengeTarget} with ${parent?.value ?? 'the root'} and choose the ${target.direction} link.`)
      return
    }
    const inserted = insertBst(tree, challengeTarget)
    setTree(inserted.tree)
    setChallengeFeedback(`Correct. ${challengeTarget} belongs ${direction} of ${parentLabel(tree.root, parentId)}.`)
    finishChallenge()
  }

  return (
    <VisualizerWorkspace title="Binary search trees" module={binarySearchTreeModule}>
      <div className="bst-config" role="group" aria-label="Tree configuration">
        <label className="bst-field"><span>Preset</span><select value={preset} onChange={(event) => { const selected = event.target.value; if (selected === 'custom') return; const nextPreset = selected as keyof typeof presets; resetToTree(createBst(presets[nextPreset]), nextPreset) }}><option value="empty">Empty tree</option><option value="balanced">Balanced example</option><option value="skewed">Skewed example</option><option value="custom">Custom values</option></select></label>
        <label className="bst-field"><span>Custom values</span><input value={initialValues} onChange={(event) => setInitialValues(event.target.value)} placeholder="50, 30, 70" aria-describedby="bst-value-limit" aria-invalid={Boolean(configurationError)} /></label>
        <button type="button" className="button button-secondary" onClick={loadInitialValues}>Load values</button>
      </div>
      <p id="bst-value-limit" className="bst-input-note">Up to {MAX_BST_NODES} unique integers, separated by commas.</p>
      {configurationError ? <p className="bst-validation" role="alert">{configurationError}</p> : null}

      <div className="bst-mode-tabs" role="tablist" aria-label="BST activity mode">
        <button type="button" role="tab" aria-selected={mode === 'explore'} className={mode === 'explore' ? 'bst-mode-tab bst-mode-tab-active' : 'bst-mode-tab'} onClick={() => { cancelPlan(); setMode('explore'); setChallengeFeedback(null) }}>Explore</button>
        <button type="button" role="tab" aria-selected={mode === 'challenge'} className={mode === 'challenge' ? 'bst-mode-tab bst-mode-tab-active' : 'bst-mode-tab'} onClick={startChallenge}>Challenge</button>
      </div>

      {mode === 'challenge' ? (
        <section className="bst-challenge-panel" aria-labelledby="bst-challenge-title">
          <div><h2 id="bst-challenge-title">Where should {challengeTarget} go?</h2><p>Choose an empty link using the buttons below the tree.</p></div>
          <div className="bst-challenge-actions"><button type="button" className="button button-secondary" onClick={() => { setChallengeTarget(challengeTarget === 65 ? 35 : 65); setChallengeFeedback(null) }}>New value</button><button type="button" className="button button-quiet" onClick={() => resetToTree(createBst(presets.balanced), 'balanced')}>Reset tree</button></div>
          {challengeFeedback ? <p className={challengeComplete ? 'bst-challenge-feedback bst-challenge-success' : 'bst-challenge-feedback'} role="status">{challengeFeedback}</p> : challengeComplete ? <p className="bst-challenge-feedback bst-challenge-success" role="status">Challenge complete in this browser.</p> : null}
        </section>
      ) : null}

      <section className="bst-tree-panel" aria-label="Tree visualization">
        <TreeDiagram tree={displayTree} activeNodeId={currentStep?.nodeId ?? null} visitedNodeIds={visitedNodeIds} challenge={mode === 'challenge'} targetValue={challengeTarget} onSlotSelect={chooseInsertionSlot} />
        {mode === 'explore' ? <p className="bst-tree-status" aria-live="polite">{currentStep?.message ?? operationSummary}</p> : null}
        {traversalOutput ? <p className="bst-tree-status">{operationLabels[plan?.operation ?? operation]}: {traversalOutput}</p> : null}
      </section>

      {mode === 'explore' ? <>
        <section className="bst-controls" aria-label="BST operation controls">
          <div className="bst-operation">
            <label className="bst-field"><span>Operation</span><select aria-label="Operation" value={operation} onChange={(event) => { cancelPlan(); setOperation(event.target.value as BstOperation); setValidationError(null) }}>{Object.entries(operationLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
            {needsValue(operation) ? <label className="bst-field bst-operation-value"><span>Value</span><input aria-label="Value" value={valueInput} onChange={(event) => setValueInput(event.target.value)} inputMode="numeric" aria-invalid={Boolean(validationError)} /></label> : null}
            <button type="button" className="button button-primary" aria-label={`Run ${operationLabels[operation].toLowerCase()}`} onClick={runOperation}>{needsValue(operation) ? `Run ${operation}` : 'Run'}</button>
          </div>
          <div className="bst-playback" role="group" aria-label="Playback">
            <button type="button" className="button button-secondary" onClick={() => setPlaying((current) => !current)} disabled={!plan} aria-label={playing ? 'Pause operation' : 'Play operation'}>{playing ? 'Pause' : 'Play'}</button>
            <button type="button" className="button button-secondary" onClick={() => { setPlaying(false); advanceStep() }} disabled={!plan}>Step</button>
            <label className="bst-field bst-speed-field"><span>Speed</span><select value={speed} onChange={(event) => setSpeed(event.target.value)}><option value="1100">Slow</option><option value="700">Steady</option><option value="320">Fast</option></select></label>
            <button type="button" className="button button-quiet" onClick={() => resetToTree(createBst(preset === 'custom' ? customValues : presets[preset]), preset)}>Reset</button>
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

function valuesInOrder(node: BstNode | null): number[] {
  if (!node) return []
  return [...valuesInOrder(node.left), node.value, ...valuesInOrder(node.right)]
}

function findNode(node: BstNode | null, id: string | null): BstNode | null {
  if (!node || !id) return null
  if (node.id === id) return node
  return findNode(node.left, id) ?? findNode(node.right, id)
}

function parentLabel(root: BstNode | null, parentId: string) {
  return findNode(root, parentId)?.value ?? 'the selected node'
}
