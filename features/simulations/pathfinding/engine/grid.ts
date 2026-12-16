export interface Point {
  row: number
  col: number
}

export interface PathfindingGrid {
  rows: number
  cols: number
  start: Point
  goal: Point
  walls: string[]
}

export type PathfindingAlgorithm = 'bfs' | 'dfs' | 'a-star'

export interface PathfindingResult {
  found: boolean
  visited: Point[]
  path: Point[]
}

const pointKey = ({ row, col }: Point) => `${row}:${col}`

const presets: string[][] = [
  ['1:3', '1:4', '2:1', '2:4', '3:6', '4:2', '4:6', '5:2', '6:4', '6:5'],
  ['0:4', '1:4', '2:1', '2:2', '2:6', '3:2', '4:2', '4:5', '5:5', '6:1', '6:6'],
  ['1:2', '1:3', '1:6', '2:3', '3:1', '3:5', '4:1', '4:5', '5:3', '6:3'],
]

export function createDemoGrid(seed = 0): PathfindingGrid {
  return {
    rows: 7,
    cols: 9,
    start: { row: 6, col: 0 },
    goal: { row: 0, col: 8 },
    walls: [...presets[Math.abs(seed) % presets.length]],
  }
}

export function toggleWall(grid: PathfindingGrid, point: Point): PathfindingGrid {
  const key = pointKey(point)
  if (pointKey(grid.start) === key || pointKey(grid.goal) === key) return grid
  const walls = grid.walls.includes(key) ? grid.walls.filter((wall) => wall !== key) : [...grid.walls, key]
  return { ...grid, walls }
}

const directions = [
  { row: -1, col: 0 },
  { row: 0, col: 1 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
]

const manhattanDistance = (from: Point, to: Point) => Math.abs(from.row - to.row) + Math.abs(from.col - to.col)

const inBounds = (grid: PathfindingGrid, point: Point) => point.row >= 0 && point.row < grid.rows && point.col >= 0 && point.col < grid.cols

const neighbors = (grid: PathfindingGrid, point: Point) => directions
  .map((direction) => ({ row: point.row + direction.row, col: point.col + direction.col }))
  .filter((next) => inBounds(grid, next) && !grid.walls.includes(pointKey(next)))

const reconstructPath = (grid: PathfindingGrid, previous: Map<string, string>, reached: boolean) => {
  if (!reached) return []

  const path: Point[] = []
  let cursor = pointKey(grid.goal)
  while (cursor !== pointKey(grid.start)) {
    const [row, col] = cursor.split(':').map(Number)
    path.unshift({ row, col })
    cursor = previous.get(cursor)!
  }
  path.unshift(grid.start)
  return path
}

interface QueueEntry {
  point: Point
  score: number
  heuristic: number
  order: number
}

export function runPathfinding(grid: PathfindingGrid, algorithm: PathfindingAlgorithm = 'bfs'): PathfindingResult {
  const startKey = pointKey(grid.start)
  const goalKey = pointKey(grid.goal)
  const visited = new Set<string>()
  const previous = new Map<string, string>()
  const visitedOrder: Point[] = []
  let reached = false

  if (algorithm === 'a-star') {
    const open: QueueEntry[] = [{ point: grid.start, score: 0, heuristic: manhattanDistance(grid.start, grid.goal), order: 0 }]
    const gScores = new Map<string, number>([[startKey, 0]])
    let order = 1

    while (open.length > 0) {
      open.sort((left, right) => left.score - right.score || left.heuristic - right.heuristic || left.order - right.order)
      const current = open.shift()!
      const currentKey = pointKey(current.point)
      if (visited.has(currentKey)) continue
      visited.add(currentKey)
      visitedOrder.push(current.point)
      if (currentKey === goalKey) {
        reached = true
        break
      }

      for (const next of neighbors(grid, current.point)) {
        const nextKey = pointKey(next)
        if (visited.has(nextKey)) continue
        const score = (gScores.get(currentKey) ?? 0) + 1
        if (score >= (gScores.get(nextKey) ?? Number.POSITIVE_INFINITY)) continue
        gScores.set(nextKey, score)
        previous.set(nextKey, currentKey)
        const heuristic = manhattanDistance(next, grid.goal)
        open.push({ point: next, score: score + heuristic, heuristic, order: order++ })
      }
    }
  } else {
    const frontier: Point[] = [grid.start]
    const discovered = new Set<string>([startKey])

    while (frontier.length > 0) {
      const current = algorithm === 'dfs' ? frontier.pop()! : frontier.shift()!
      const currentKey = pointKey(current)
      visited.add(currentKey)
      visitedOrder.push(current)
      if (currentKey === goalKey) {
        reached = true
        break
      }

      const nextPoints = algorithm === 'dfs' ? neighbors(grid, current).reverse() : neighbors(grid, current)
      for (const next of nextPoints) {
        const nextKey = pointKey(next)
        if (discovered.has(nextKey)) continue
        discovered.add(nextKey)
        previous.set(nextKey, currentKey)
        frontier.push(next)
      }
    }
  }

  return { found: reached, visited: visitedOrder, path: reconstructPath(grid, previous, reached) }
}

export function findPath(grid: PathfindingGrid, algorithm: PathfindingAlgorithm = 'bfs'): PathfindingResult {
  return runPathfinding(grid, algorithm)
}

export const pointKeyForTest = pointKey
