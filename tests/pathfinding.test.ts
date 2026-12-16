import { describe, expect, it } from 'vitest'
import { createDemoGrid, findPath, toggleWall } from '@/features/simulations/pathfinding/engine/grid'

describe('pathfinding engine', () => {
  it('finds a deterministic shortest path around walls', () => {
    const grid = {
      rows: 3,
      cols: 4,
      start: { row: 2, col: 0 },
      goal: { row: 0, col: 3 },
      walls: ['1:0', '1:1', '1:2'],
    }

    const first = findPath(grid)
    const second = findPath(grid)

    expect(first).toEqual(second)
    expect(first.found).toBe(true)
    expect(first.path).toEqual([
      { row: 2, col: 0 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
      { row: 1, col: 3 },
      { row: 0, col: 3 },
    ])
  })

  it('reports no route when the goal is enclosed', () => {
    const grid = {
      rows: 3,
      cols: 3,
      start: { row: 2, col: 0 },
      goal: { row: 0, col: 2 },
      walls: ['0:1', '1:1', '1:2'],
    }

    for (const algorithm of ['bfs', 'dfs', 'a-star'] as const) {
      expect(findPath(grid, algorithm)).toMatchObject({ found: false, path: [] })
    }
  })

  it('runs BFS, DFS, and A* deterministically on the same walls', () => {
    const grid = {
      rows: 5,
      cols: 6,
      start: { row: 4, col: 0 },
      goal: { row: 0, col: 5 },
      walls: ['3:0', '3:1', '1:2', '2:2', '1:4', '2:4'],
    }

    for (const algorithm of ['bfs', 'dfs', 'a-star'] as const) {
      const first = findPath(grid, algorithm)
      expect(first).toEqual(findPath(grid, algorithm))
      expect(first.found).toBe(true)
      expect(new Set(first.visited.map(({ row, col }) => `${row}:${col}`)).size).toBe(first.visited.length)
    }

    const bfs = findPath(grid, 'bfs')
    const aStar = findPath(grid, 'a-star')
    expect(aStar.path.length).toBe(bfs.path.length)
  })

  it('does not retain execution state between runs', () => {
    const grid = createDemoGrid()
    const first = findPath(grid, 'bfs')
    const second = findPath(grid, 'a-star')

    expect(first.visited).not.toHaveLength(0)
    expect(second.visited).not.toHaveLength(0)
    expect(second).toEqual(findPath(grid, 'a-star'))
    expect(grid.walls).toEqual(createDemoGrid().walls)
  })

  it('does not allow start or goal cells to become walls', () => {
    const grid = createDemoGrid()

    expect(toggleWall(grid, grid.start)).toEqual(grid)
    expect(toggleWall(grid, grid.goal)).toEqual(grid)
    expect(toggleWall(grid, { row: 0, col: 0 }).walls).toContain('0:0')
  })
})
