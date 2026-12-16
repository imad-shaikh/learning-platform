import type { BstOperation } from '@/features/simulations/binary-search-trees/engine/tree'

export const operationLabels: Record<BstOperation, string> = {
  insert: 'Insert',
  search: 'Search',
  delete: 'Delete',
  minimum: 'Minimum',
  maximum: 'Maximum',
  predecessor: 'Predecessor',
  successor: 'Successor',
  inorder: 'Inorder traversal',
  preorder: 'Preorder traversal',
  postorder: 'Postorder traversal',
  'level-order': 'Level-order (BFS)',
}

const editOrSearch = (operation: BstOperation) => operation === 'insert' || operation === 'search' || operation === 'delete'
export const needsValue = (operation: BstOperation) => editOrSearch(operation) || operation === 'predecessor' || operation === 'successor'
export function TreeOperationToolbar({
  operation, valueInput, speed, playing, canPlay, validationError,
  onOperationChange, onValueChange, onSpeedChange, onRun, onToggle, onStep, onReset,
}: {
  operation: BstOperation
  valueInput: string
  speed: string
  playing?: boolean
  canPlay: boolean
  validationError: string | null
  onOperationChange: (operation: BstOperation) => void
  onValueChange: (value: string) => void
  onSpeedChange: (speed: string) => void
  onRun: () => void
  onToggle: () => void
  onStep: () => void
  onReset: () => void
}) {
  return (
    <section className="bst-controls" aria-label="BST operation controls">
      <div className="bst-operation">
        <label className="bst-field"><span>Operation</span><select aria-label="Operation" value={operation} onChange={(event) => onOperationChange(event.target.value as BstOperation)}>{Object.entries(operationLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        {needsValue(operation) ? <label className="bst-field bst-operation-value"><span>Value</span><input aria-label="Value" value={valueInput} onChange={(event) => onValueChange(event.target.value)} inputMode="numeric" aria-invalid={Boolean(validationError)} /></label> : null}
        <button type="button" className="button button-primary" aria-label={`Run ${operationLabels[operation].toLowerCase()}`} onClick={onRun}>{editOrSearch(operation) ? `Run ${operation}` : 'Run'}</button>
      </div>
      <div className="bst-playback" role="group" aria-label="Playback">
        <button type="button" className="button button-secondary" onClick={onToggle} disabled={!canPlay} aria-label={playing ? 'Pause operation' : 'Play operation'}>{playing ? 'Pause' : 'Play'}</button>
        <button type="button" className="button button-secondary" onClick={onStep} disabled={!canPlay}>Step</button>
        <label className="bst-field bst-speed-field"><span>Speed</span><select value={speed} onChange={(event) => onSpeedChange(event.target.value)}><option value="1100">Slow</option><option value="700">Steady</option><option value="320">Fast</option></select></label>
        <button type="button" className="button button-quiet" onClick={onReset}>Reset</button>
      </div>
      {validationError ? <p className="bst-validation" role="alert">{validationError}</p> : null}
    </section>
  )
}
