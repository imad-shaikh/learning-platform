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

export function findPath(grid: PathfindingGrid): PathfindingResult {
  const queue: Point[] = [grid.start]
  const visited = new Set<string>([pointKey(grid.start)])
  const previous = new Map<string, string>()
  const visitedOrder: Point[] = []
  const directions = [
    { row: -1, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
  ]

  while (queue.length > 0) {
    const current = queue.shift()!
    visitedOrder.push(current)
    if (pointKey(current) === pointKey(grid.goal)) break

    for (const direction of directions) {
      const next = { row: current.row + direction.row, col: current.col + direction.col }
      const key = pointKey(next)
      const inBounds = next.row >= 0 && next.row < grid.rows && next.col >= 0 && next.col < grid.cols
      if (!inBounds || grid.walls.includes(key) || visited.has(key)) continue
      visited.add(key)
      previous.set(key, pointKey(current))
      queue.push(next)
    }
  }

  const path: Point[] = []
  let cursor = pointKey(grid.goal)
  if (visited.has(cursor)) {
    while (cursor !== pointKey(grid.start)) {
      const [row, col] = cursor.split(':').map(Number)
      path.unshift({ row, col })
      cursor = previous.get(cursor)!
    }
    path.unshift(grid.start)
  }

  return { found: path.length > 0, visited: visitedOrder, path }
}

export const pointKeyForTest = pointKey
