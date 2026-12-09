'use client'

import { useEffect, useMemo, useState } from 'react'
import { ModuleContextNav } from '@/components/module-context-nav'
import { ModuleContentNavigator } from '@/components/module-content-navigator'
import { SiteHeader } from '@/components/site-header'
import { binarySearchTreeModule, learningModules } from '@/lib/modules'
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

const pseudocode: Record<BstOperation, string[]> = {
  insert: ['Start at the root.', 'If the tree is empty, create the root.', 'If equal, ignore the duplicate.', 'If smaller, move left.', 'If larger, move right.', 'Create a node at the empty link.'],
  search: ['Start at the root.', 'If the node is empty, stop.', 'If equal, return the node.', 'If smaller, move left.', 'If larger, move right.', 'If no node remains, report absent.'],
  delete: ['Find the target node.', 'If it is absent, stop.', 'If it is a leaf, remove its link.', 'If it has one child, connect that child.', 'If it has two children, find the successor.', 'Copy the successor and remove it.'],
  inorder: ['Traverse left subtree.', 'Visit the node.', 'Traverse right subtree.', 'Repeat recursively.'],
  preorder: ['Visit the node.', 'Traverse left subtree.', 'Traverse right subtree.', 'Repeat recursively.'],
  postorder: ['Traverse left subtree.', 'Traverse right subtree.', 'Visit the node.', 'Repeat recursively.'],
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

function parseValues(raw: string) {
  const values = raw.split(',').map((part) => part.trim()).filter(Boolean)
  if (values.length > MAX_BST_NODES) return { error: `Use at most ${MAX_BST_NODES} values.` }
  const parsed = values.map(Number)
  if (parsed.some((value) => !Number.isInteger(value))) return { error: 'Use whole numbers separated by commas.' }
  if (new Set(parsed).size !== parsed.length) return { error: 'Values must be unique; duplicate inputs are not loaded.' }
  return { values: parsed }
}

function countDepth(node: BstNode | null, depth = 0): { count: number; maxDepth: number } {
  if (!node) return { count: 0, maxDepth: -1 }
  const left = countDepth(node.left, depth + 1)
  const right = countDepth(node.right, depth + 1)
  return { count: 1 + left.count + right.count, maxDepth: Math.max(depth, left.maxDepth, right.maxDepth) }
}

type PositionedNode = { node: BstNode; x: number; y: number; depth: number }

function layoutTree(tree: BstTree) {
  const stats = countDepth(tree.root)
  const nodes: PositionedNode[] = []
  let order = 0
  const visit = (node: BstNode | null, depth: number) => {
    if (!node) return
    visit(node.left, depth + 1)
    const x = stats.count <= 1 ? 50 : 18 + (order++ / (stats.count - 1)) * 64
    nodes.push({ node, x, y: depth * 78 + 38, depth })
    visit(node.right, depth + 1)
  }
  visit(tree.root, 0)
  const byId = new Map(nodes.map((item) => [item.node.id, item]))
  const edges = nodes.flatMap(({ node }) => [node.left ? [node.id, node.left.id] : null, node.right ? [node.id, node.right.id] : null]).filter((edge): edge is [string, string] => Boolean(edge))
  return { nodes, byId, edges, height: Math.max(150, (stats.maxDepth + 1) * 78 + 58) }
}

function TreeDiagram({ tree, activeNodeId, visitedNodeIds, challenge, targetValue, onSlotSelect }: { tree: BstTree; activeNodeId: string | null; visitedNodeIds: Set<string>; challenge?: boolean; targetValue?: number; onSlotSelect?: (parentId: string, direction: BstDirection) => void }) {
  const layout = useMemo(() => layoutTree(tree), [tree])
  const slots = challenge ? getInsertionSlots(tree) : []

  return (
    <div className="bst-tree-scroll" aria-label={`Binary search tree with ${tree.nodeCount} nodes`}>
      <div className="bst-tree-canvas" style={{ height: layout.height, minWidth: tree.nodeCount > 9 ? `${Math.min(1200, tree.nodeCount * 60)}px` : undefined }}>
        <svg className="bst-tree-edges" viewBox={`0 0 100 ${layout.height}`} preserveAspectRatio="none" aria-hidden="true">
          {layout.edges.map(([fromId, toId]) => {
            const from = layout.byId.get(fromId)
            const to = layout.byId.get(toId)
            return from && to ? <line key={`${fromId}-${toId}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} /> : null
          })}
        </svg>
        {layout.nodes.map(({ node, x, y }) => {
          const active = node.id === activeNodeId
          const visited = visitedNodeIds.has(node.id)
          return <div key={node.id} className={`bst-node ${active ? 'bst-node-active' : ''} ${visited ? 'bst-node-visited' : ''}`} style={{ left: `${x}%`, top: y }} aria-label={`Node ${node.value}${active ? ', current step' : ''}`} role="img">{node.value}</div>
        })}
      </div>
      {challenge ? <div className="bst-slot-list" role="group" aria-label={`Choose an empty link for ${targetValue}`}>
        {slots.map((slot) => {
          const parent = layout.byId.get(slot.parentId)
          if (!parent) return null
          const label = `Place ${targetValue} ${slot.direction} of ${parent.node.value}`
          return <button key={`${slot.parentId}-${slot.direction}`} type="button" className="bst-insertion-slot" onClick={() => onSlotSelect?.(slot.parentId, slot.direction)} aria-label={label}><span aria-hidden="true">{slot.direction === 'left' ? '↙' : '↘'}</span><span>{slot.direction} of {parent.node.value}</span></button>
        })}
      </div> : null}
    </div>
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
  const [operationSummary, setOperationSummary] = useState('Choose an operation to see each comparison.')
  const [reducedMotion, setReducedMotion] = useState(false)

  useEffect(() => {
    setChallengeComplete(loadModuleProgress(binarySearchTreeModule.id, window.localStorage).challengeComplete)
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  const displayTree = plan?.steps[stepIndex]?.tree ?? tree
  const currentStep: BstStep | undefined = plan?.steps[stepIndex]
  const visitedNodeIds = useMemo(() => new Set((plan?.steps.slice(0, stepIndex + 1) ?? []).map((step) => step.nodeId).filter((id): id is string => Boolean(id))), [plan, stepIndex])
  const stats = useMemo(() => countDepth(displayTree.root), [displayTree])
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
    setChallengeFeedback(null)
  }

  const runOperation = () => {
    setValidationError(null)
    const value = needsValue(operation) ? Number(valueInput.trim()) : undefined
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
      setValidationError(parsed.error)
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
    <div className="page-shell">
      <SiteHeader active="Playground" />
      <main className="app-page">
        <div className="app-shell app-shell-with-navigator bst-shell">
          <ModuleContentNavigator modules={learningModules} currentModuleId={binarySearchTreeModule.id} kind="visualizer" />
          <aside className="app-sidebar simulation-sidebar bst-sidebar">
            <h1>Binary search trees</h1>
            <p>Make ordering, shape, and operation cost visible.</p>
            <div className="bst-sidebar-controls">
              <label className="bst-field"><span>Preset</span><select value={preset} onChange={(event) => { const selected = event.target.value; if (selected === 'custom') return; const nextPreset = selected as keyof typeof presets; resetToTree(createBst(presets[nextPreset]), nextPreset) }}><option value="empty">Empty tree</option><option value="balanced">Balanced example</option><option value="skewed">Skewed example</option><option value="custom">Custom values</option></select></label>
              <label className="bst-field"><span>Custom values</span><input value={initialValues} onChange={(event) => setInitialValues(event.target.value)} placeholder="50, 30, 70" inputMode="numeric" /></label>
              <button type="button" className="button button-secondary" onClick={loadInitialValues}>Load values</button>
            </div>
            <p className="simulation-note">Unique integers only · {MAX_BST_NODES}-node limit</p>
          </aside>

          <section className="app-main bst-main" aria-labelledby="bst-title">
            <div className="app-toolbar"><div><span className="status-dot" aria-hidden="true" /> <span>Deterministic tree model</span></div><span>{displayTree.nodeCount} nodes</span></div>
            <div className="app-heading"><h2 id="bst-title">Binary search tree simulator</h2><p>Run operations step by step, then test the ordering yourself.</p><ModuleContextNav module={binarySearchTreeModule} current="Experiment" /></div>

            <div className="bst-mode-tabs" role="tablist" aria-label="BST activity mode">
              <button type="button" role="tab" aria-selected={mode === 'explore'} className={mode === 'explore' ? 'bst-mode-tab bst-mode-tab-active' : 'bst-mode-tab'} onClick={() => { cancelPlan(); setMode('explore'); setChallengeFeedback(null) }}>Explore</button>
              <button type="button" role="tab" aria-selected={mode === 'challenge'} className={mode === 'challenge' ? 'bst-mode-tab bst-mode-tab-active' : 'bst-mode-tab'} onClick={startChallenge}>Challenge</button>
            </div>

            {mode === 'explore' ? (
              <section className="bst-controls" aria-label="BST operation controls">
                <div className="bst-control-grid">
                  <label className="bst-field"><span>Operation</span><select aria-label="Operation" value={operation} onChange={(event) => { cancelPlan(); setOperation(event.target.value as BstOperation); setValidationError(null) }}>{Object.entries(operationLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
                  {needsValue(operation) ? <label className="bst-field"><span>Value</span><input aria-label="Value" value={valueInput} onChange={(event) => setValueInput(event.target.value)} inputMode="numeric" aria-invalid={Boolean(validationError)} /></label> : null}
                  <button type="button" className="button button-primary" onClick={runOperation}>Run {operationLabels[operation].toLowerCase()}</button>
                  <button type="button" className="button button-secondary" onClick={() => setPlaying((current) => !current)} disabled={!plan} aria-label={playing ? 'Pause operation' : 'Play operation'}>{playing ? 'Pause' : 'Play'}</button>
                  <button type="button" className="button button-secondary" onClick={() => { setPlaying(false); advanceStep() }} disabled={!plan}>Step</button>
                  <label className="bst-field bst-speed-field"><span>Speed</span><select value={speed} onChange={(event) => setSpeed(event.target.value)}><option value="1100">Slow</option><option value="700">Steady</option><option value="320">Fast</option></select></label>
                  <button type="button" className="button button-quiet" onClick={() => resetToTree(createBst(preset === 'custom' ? customValues : presets[preset]), preset)}>Reset</button>
                </div>
                {validationError ? <p className="bst-validation" role="alert">{validationError}</p> : null}
              </section>
            ) : (
              <section className="bst-challenge-panel" aria-labelledby="bst-challenge-title">
                <div><span className="eyebrow">Insertion challenge</span><h3 id="bst-challenge-title">Where should {challengeTarget} go?</h3><p>Choose an empty link. The engine will check the comparisons and explain the choice.</p></div>
                <div className="bst-challenge-actions"><button type="button" className="button button-secondary" onClick={() => { setChallengeTarget(challengeTarget === 65 ? 35 : 65); setChallengeFeedback(null) }}>New value</button><button type="button" className="button button-quiet" onClick={() => resetToTree(createBst(presets.balanced), 'balanced')}>Reset tree</button></div>
                {challengeFeedback ? <p className={challengeComplete ? 'bst-challenge-feedback bst-challenge-success' : 'bst-challenge-feedback'} role="status">{challengeFeedback}</p> : challengeComplete ? <p className="bst-challenge-feedback bst-challenge-success" role="status">Challenge complete in this browser.</p> : null}
              </section>
            )}

            <section className="bst-tree-panel" aria-labelledby="bst-tree-title">
              <div className="section-heading-row"><div><h3 id="bst-tree-title">Tree state</h3><p className="muted-note">{mode === 'challenge' ? `Select a link for ${challengeTarget}.` : currentStep?.message ?? operationSummary}</p></div><div className="bst-tree-stats"><span>Height <strong>{stats.maxDepth + 1}</strong></span><span>Nodes <strong>{displayTree.nodeCount}</strong></span></div></div>
              <TreeDiagram tree={displayTree} activeNodeId={currentStep?.nodeId ?? null} visitedNodeIds={visitedNodeIds} challenge={mode === 'challenge'} targetValue={challengeTarget} onSlotSelect={chooseInsertionSlot} />
              <p className="bst-tree-help" aria-live="polite">{mode === 'challenge' ? 'Keyboard users can tab through each empty insertion link.' : traversalOutput ? `${operationLabels[plan?.operation ?? operation]}: ${traversalOutput}` : currentStep?.message ?? 'Choose an operation to see the tree respond.'}</p>
            </section>

            {mode === 'explore' ? <section className="bst-pseudocode" aria-labelledby="bst-pseudocode-title"><div className="section-heading-row"><div><h3 id="bst-pseudocode-title">How the operation works</h3><p className="muted-note">The highlighted line matches the current step.</p></div></div><ol>{pseudocode[operation].map((line, index) => <li key={line} className={currentStep?.pseudocodeLine === index + 1 ? 'bst-pseudocode-active' : ''}><code>{line}</code></li>)}</ol></section> : null}
          </section>
        </div>
      </main>
    </div>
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
