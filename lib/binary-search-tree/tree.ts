export const MAX_BST_NODES = 31

export type BstDirection = 'left' | 'right'
type DepthFirstOrder = 'inorder' | 'preorder' | 'postorder'
type TraversalOrder = DepthFirstOrder | 'level-order'
type ExtremaOperation = 'minimum' | 'maximum'
type NeighborOperation = 'predecessor' | 'successor'
export type BstOperation = 'insert' | 'search' | 'delete' | TraversalOrder | ExtremaOperation | NeighborOperation

export type BstNode = {
  id: string
  value: number
  left: BstNode | null
  right: BstNode | null
}

export type BstTree = {
  root: BstNode | null
  nodeCount: number
  nextNodeId: number
}

export type BstStepKind = 'compare' | 'visit' | 'insert' | 'duplicate' | 'found' | 'not-found' | 'replace' | 'delete' | 'traversal'

export type BstStep = {
  kind: BstStepKind
  nodeId: string | null
  value?: number
  direction?: BstDirection
  message: string
  pseudocodeLine: number
  tree: BstTree
}

export type BstOperationPlan = {
  operation: BstOperation
  value?: number
  steps: BstStep[]
  finalTree: BstTree
  result: 'inserted' | 'duplicate' | 'found' | 'not-found' | 'no-neighbor' | 'deleted' | 'empty' | 'limit'
  values?: number[]
  matchedValue?: number
}

export type BstInsertionTarget = {
  parentId: string | null
  direction: BstDirection | 'root'
  duplicate: boolean
  blockedByLimit: boolean
}

export type BstInsertionSlot = {
  parentId: string
  direction: BstDirection
  depth: number
}

export function findBstNode(node: BstNode | null, id: string | null): BstNode | null {
  if (!node || !id) return null
  if (node.id === id) return node
  return findBstNode(node.left, id) ?? findBstNode(node.right, id)
}

export function emptyBst(): BstTree {
  return { root: null, nodeCount: 0, nextNodeId: 1 }
}

function cloneNode(node: BstNode | null): BstNode | null {
  if (!node) return null
  return { id: node.id, value: node.value, left: cloneNode(node.left), right: cloneNode(node.right) }
}

export function cloneBst(tree: BstTree): BstTree {
  return { root: cloneNode(tree.root), nodeCount: tree.nodeCount, nextNodeId: tree.nextNodeId }
}

function step(tree: BstTree, details: Omit<BstStep, 'tree'>): BstStep {
  return { ...details, tree: cloneBst(tree) }
}

export function insertBst(tree: BstTree, value: number): { tree: BstTree; steps: BstStep[]; result: BstOperationPlan['result'] } {
  if (!Number.isSafeInteger(value)) return { tree, steps: [], result: 'not-found' }
  const next = cloneBst(tree)
  const steps: BstStep[] = []
  if (next.nodeCount >= MAX_BST_NODES) {
    steps.push(step(next, { kind: 'not-found', nodeId: null, value, message: `The tree limit is ${MAX_BST_NODES} nodes.`, pseudocodeLine: 1 }))
    return { tree, steps, result: 'limit' }
  }

  if (!next.root) {
    next.root = { id: `n${next.nextNodeId}`, value, left: null, right: null }
    next.nextNodeId += 1
    next.nodeCount = 1
    steps.push(step(next, { kind: 'insert', nodeId: next.root.id, value, message: `${value} becomes the root.`, pseudocodeLine: 2 }))
    return { tree: next, steps, result: 'inserted' }
  }

  let current = next.root
  while (current) {
    if (value === current.value) {
      steps.push(step(next, { kind: 'duplicate', nodeId: current.id, value, message: `${value} is already in the tree; duplicates are ignored.`, pseudocodeLine: 3 }))
      return { tree: next, steps, result: 'duplicate' }
    }

    const direction: BstDirection = value < current.value ? 'left' : 'right'
    steps.push(step(next, { kind: 'compare', nodeId: current.id, value, direction, message: `${value} is ${direction === 'left' ? 'less' : 'greater'} than ${current.value}; move ${direction}.`, pseudocodeLine: direction === 'left' ? 4 : 5 }))

    if (!current[direction]) {
      const inserted: BstNode = { id: `n${next.nextNodeId}`, value, left: null, right: null }
      next.nextNodeId += 1
      current[direction] = inserted
      next.nodeCount += 1
      steps.push(step(next, { kind: 'insert', nodeId: inserted.id, value, direction, message: `Insert ${value} as the ${direction} child of ${current.value}.`, pseudocodeLine: 6 }))
      return { tree: next, steps, result: 'inserted' }
    }

    current = current[direction]!
  }

  return { tree: next, steps, result: 'inserted' }
}

export function searchBst(tree: BstTree, value: number): { steps: BstStep[]; result: 'found' | 'not-found'; nodeId?: string } {
  if (!Number.isSafeInteger(value)) return { steps: [], result: 'not-found' }
  const steps: BstStep[] = []
  let current = tree.root

  while (current) {
    const direction: BstDirection | undefined = value === current.value ? undefined : value < current.value ? 'left' : 'right'
    steps.push(step(tree, {
      kind: 'compare',
      nodeId: current.id,
      value,
      direction,
      message: value === current.value ? `${value} matches this node.` : `${value} is ${direction === 'left' ? 'less' : 'greater'} than ${current.value}; move ${direction}.`,
      pseudocodeLine: value === current.value ? 3 : direction === 'left' ? 4 : 5,
    }))

    if (value === current.value) {
      steps.push(step(tree, { kind: 'found', nodeId: current.id, value, message: `Found ${value}.`, pseudocodeLine: 6 }))
      return { steps, result: 'found', nodeId: current.id }
    }

    current = current[direction!]!
  }

  steps.push(step(tree, { kind: 'not-found', nodeId: null, value, message: `${value} is not in the tree.`, pseudocodeLine: 7 }))
  return { steps, result: 'not-found' }
}

export function deleteBst(tree: BstTree, value: number): { tree: BstTree; steps: BstStep[]; result: 'deleted' | 'not-found' } {
  if (!Number.isSafeInteger(value)) return { tree, steps: [], result: 'not-found' }
  const next = cloneBst(tree)
  const steps: BstStep[] = []
  let parent: BstNode | null = null
  let directionFromParent: BstDirection | null = null
  let current = next.root

  while (current && current.value !== value) {
    const direction: BstDirection = value < current.value ? 'left' : 'right'
    steps.push(step(next, { kind: 'compare', nodeId: current.id, value, direction, message: `${value} is ${direction === 'left' ? 'less' : 'greater'} than ${current.value}; move ${direction}.`, pseudocodeLine: direction === 'left' ? 3 : 4 }))
    parent = current
    directionFromParent = direction
    current = current[direction]
  }

  if (!current) {
    steps.push(step(next, { kind: 'not-found', nodeId: null, value, message: `${value} is not in the tree, so nothing changes.`, pseudocodeLine: 5 }))
    return { tree: next, steps, result: 'not-found' }
  }

  steps.push(step(next, { kind: 'compare', nodeId: current.id, value, message: `Found ${value}; inspect its children.`, pseudocodeLine: 5 }))

  let removalMessage: string
  if (current.left && current.right) {
    let successorParent = current
    let successor = current.right
    while (successor.left) {
      steps.push(step(next, { kind: 'visit', nodeId: successor.id, value: successor.value, message: `Move left to find the smallest value in the right subtree.`, pseudocodeLine: 6 }))
      successorParent = successor
      successor = successor.left
    }

    current.value = successor.value
    steps.push(step(next, { kind: 'replace', nodeId: current.id, value: successor.value, message: `Replace the deleted value with its inorder successor, ${successor.value}.`, pseudocodeLine: 7 }))
    const successorChild = successor.right
    if (successorParent === current) successorParent.right = successorChild
    else successorParent.left = successorChild
    removalMessage = `Deleted ${value}. Removed the original successor node after copying ${successor.value}.`
  } else {
    const replacement = current.left ?? current.right
    if (!parent) next.root = replacement
    else parent[directionFromParent!] = replacement
    removalMessage = replacement ? `Deleted ${value} and reconnected its child.` : `Removed leaf ${value}.`
  }

  next.nodeCount -= 1
  steps.push(step(next, { kind: 'delete', nodeId: current.id, value, message: removalMessage, pseudocodeLine: 8 }))
  return { tree: next, steps, result: 'deleted' }
}

function traverseNode(node: BstNode | null, order: DepthFirstOrder, values: number[], steps: BstStep[], tree: BstTree) {
  if (!node) return
  if (order === 'preorder') {
    values.push(node.value)
    steps.push(step(tree, { kind: 'visit', nodeId: node.id, value: node.value, message: `Visit ${node.value} before its children.`, pseudocodeLine: 3 }))
  }
  traverseNode(node.left, order, values, steps, tree)
  if (order === 'inorder') {
    values.push(node.value)
    steps.push(step(tree, { kind: 'visit', nodeId: node.id, value: node.value, message: `Visit ${node.value} after its left subtree.`, pseudocodeLine: 4 }))
  }
  traverseNode(node.right, order, values, steps, tree)
  if (order === 'postorder') {
    values.push(node.value)
    steps.push(step(tree, { kind: 'visit', nodeId: node.id, value: node.value, message: `Visit ${node.value} after both subtrees.`, pseudocodeLine: 5 }))
  }
}

function traverseLevels(tree: BstTree, values: number[], steps: BstStep[]) {
  let level = tree.root ? [tree.root] : []
  let depth = 0
  while (level.length) {
    const nextLevel: BstNode[] = []
    for (const node of level) {
      values.push(node.value)
      if (node.left) nextLevel.push(node.left)
      if (node.right) nextLevel.push(node.right)
      steps.push(step(tree, { kind: 'visit', nodeId: node.id, value: node.value, message: `Visit ${node.value} at depth ${depth}. Add any children left to right for the next level.`, pseudocodeLine: 4 }))
    }
    level = nextLevel
    depth += 1
  }
}

export function traverseBst(tree: BstTree, order: TraversalOrder): { steps: BstStep[]; values: number[] } {
  const steps: BstStep[] = []
  const values: number[] = []
  if (order === 'level-order') traverseLevels(tree, values, steps)
  else traverseNode(tree.root, order, values, steps, tree)
  if (values.length === 0) steps.push(step(tree, { kind: 'traversal', nodeId: null, message: 'The tree is empty.', pseudocodeLine: 2 }))
  else steps.push(step(tree, { kind: 'traversal', nodeId: null, message: `${order} traversal: ${values.join(', ')}.`, pseudocodeLine: 6 }))
  return { steps, values }
}

function walkToExtreme(tree: BstTree, start: BstNode, direction: BstDirection, steps: BstStep[], pseudocodeLine: number) {
  let current = start
  while (current[direction]) {
    steps.push(step(tree, {
      kind: 'visit', nodeId: current.id, value: current.value, direction, pseudocodeLine,
      message: `Move ${direction} from ${current.value} to find a ${direction === 'left' ? 'smaller' : 'larger'} value.`,
    }))
    current = current[direction]!
  }
  return current
}

function planExtreme(tree: BstTree, operation: ExtremaOperation): BstOperationPlan {
  const steps: BstStep[] = []
  if (!tree.root) {
    steps.push(step(tree, { kind: 'not-found', nodeId: null, message: `The tree is empty. There is no ${operation}.`, pseudocodeLine: 2 }))
    return { operation, steps, finalTree: tree, result: 'empty' }
  }
  const direction = operation === 'minimum' ? 'left' : 'right'
  const match = walkToExtreme(tree, tree.root, direction, steps, 3)
  steps.push(step(tree, {
    kind: 'found', nodeId: match.id, value: match.value, pseudocodeLine: 4,
    message: `The ${operation} is ${match.value}. It has no ${direction} child.`,
  }))
  return { operation, steps, finalTree: tree, result: 'found', matchedValue: match.value }
}

function planNeighbor(tree: BstTree, operation: NeighborOperation, value?: number): BstOperationPlan {
  const steps: BstStep[] = []
  const plan = { operation, value, steps, finalTree: tree }
  if (value === undefined || !Number.isSafeInteger(value)) {
    steps.push(step(tree, { kind: 'not-found', nodeId: null, message: 'Enter a whole number to look up.', pseudocodeLine: 1 }))
    return { ...plan, result: 'not-found' }
  }

  const subtreeDirection = operation === 'predecessor' ? 'left' : 'right'
  const extremeDirection = subtreeDirection === 'left' ? 'right' : 'left'
  let current = tree.root
  let candidate: BstNode | null = null
  while (current && current.value !== value) {
    const direction: BstDirection = value < current.value ? 'left' : 'right'
    if (direction === extremeDirection) {
      candidate = current
      steps.push(step(tree, {
        kind: 'compare', nodeId: current.id, direction, value, pseudocodeLine: 3,
        message: `Save ${current.value} as a ${operation} candidate and move ${direction} toward ${value}.`,
      }))
    } else {
      steps.push(step(tree, {
        kind: 'compare', nodeId: current.id, direction, value, pseudocodeLine: 2,
        message: `${value} is ${direction === 'left' ? 'less' : 'greater'} than ${current.value}. Move ${direction}.`,
      }))
    }
    current = current[direction]
  }

  if (!current) {
    steps.push(step(tree, { kind: 'not-found', nodeId: null, value, message: `${value} is not in the tree.${tree.root ? '' : ' The tree is empty.'}`, pseudocodeLine: 4 }))
    return { ...plan, result: tree.root ? 'not-found' : 'empty' }
  }

  const subtree = current[subtreeDirection]
  if (subtree) {
    steps.push(step(tree, {
      kind: 'visit', nodeId: current.id, value, direction: subtreeDirection, pseudocodeLine: 5,
      message: `Found ${value}. Look in its ${subtreeDirection} subtree for the ${operation}.`,
    }))
    candidate = walkToExtreme(tree, subtree, extremeDirection, steps, 6)
  } else {
    steps.push(step(tree, {
      kind: 'visit', nodeId: current.id, value, pseudocodeLine: 7,
      message: candidate ? `${value} has no ${subtreeDirection} child. Use the saved ancestor, ${candidate.value}.` : `${value} has no ${subtreeDirection} child and no qualifying ancestor.`,
    }))
  }

  steps.push(step(tree, candidate ? {
    kind: 'found', nodeId: candidate.id, value: candidate.value, pseudocodeLine: 8,
    message: `The inorder ${operation} of ${value} is ${candidate.value}.`,
  } : {
    kind: 'not-found', nodeId: null, value, pseudocodeLine: 8,
    message: `${value} has no inorder ${operation}.`,
  }))
  return candidate ? { ...plan, result: 'found', matchedValue: candidate.value } : { ...plan, result: 'no-neighbor' }
}

export function planBstOperation(tree: BstTree, operation: BstOperation, value?: number): BstOperationPlan {
  if (operation === 'insert') {
    const result = insertBst(tree, value ?? Number.NaN)
    return { operation, value, steps: result.steps, finalTree: result.tree, result: result.result }
  }
  if (operation === 'search') {
    const result = searchBst(tree, value ?? Number.NaN)
    return { operation, value, steps: result.steps, finalTree: tree, result: result.result }
  }
  if (operation === 'delete') {
    const result = deleteBst(tree, value ?? Number.NaN)
    return { operation, value, steps: result.steps, finalTree: result.tree, result: result.result }
  }
  if (operation === 'minimum' || operation === 'maximum') return planExtreme(tree, operation)
  if (operation === 'predecessor' || operation === 'successor') return planNeighbor(tree, operation, value)

  const result = traverseBst(tree, operation)
  return { operation, steps: result.steps, finalTree: tree, result: result.values.length ? 'found' : 'empty', values: result.values }
}

export function createBst(values: readonly number[] = []): BstTree {
  return values.slice(0, MAX_BST_NODES).reduce((tree, value) => insertBst(tree, value).tree, emptyBst())
}

export function findInsertionTarget(tree: BstTree, value: number): BstInsertionTarget {
  if (tree.nodeCount >= MAX_BST_NODES) return { parentId: null, direction: 'root', duplicate: false, blockedByLimit: true }
  if (!tree.root) return { parentId: null, direction: 'root', duplicate: false, blockedByLimit: false }

  let current: BstNode | null = tree.root
  while (current) {
    if (value === current.value) return { parentId: current.id, direction: 'root', duplicate: true, blockedByLimit: false }
    const direction: BstDirection = value < current.value ? 'left' : 'right'
    if (!current[direction]) return { parentId: current.id, direction, duplicate: false, blockedByLimit: false }
    current = current[direction]
  }

  return { parentId: null, direction: 'root', duplicate: false, blockedByLimit: false }
}

export function chooseInsertionChallengeValue(tree: BstTree, previous?: number | null): number | null {
  if (!tree.root || tree.nodeCount >= MAX_BST_NODES) return null

  const available = (value: number) => Number.isSafeInteger(value) && value !== previous && !findInsertionTarget(tree, value).duplicate
  const preferred = tree.root.value === 50 ? 65 : tree.root.value + 1
  for (const value of [preferred, 65, 35]) {
    if (available(value)) return value
  }
  // More distinct candidates than the tree and the previous target can occupy.
  for (let value = 0; value <= MAX_BST_NODES; value += 1) {
    if (available(value)) return value
  }
  return null
}

export function getInsertionSlots(tree: BstTree): BstInsertionSlot[] {
  if (!tree.root) return []
  const slots: BstInsertionSlot[] = []
  const visit = (node: BstNode, depth: number) => {
    if (node.left) visit(node.left, depth + 1)
    else slots.push({ parentId: node.id, direction: 'left', depth: depth + 1 })
    if (node.right) visit(node.right, depth + 1)
    else slots.push({ parentId: node.id, direction: 'right', depth: depth + 1 })
  }
  visit(tree.root, 0)
  return slots
}
