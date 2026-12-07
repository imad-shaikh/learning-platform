import { describe, expect, it } from 'vitest'
import { createDemoGrid, findPath, toggleWall } from '@/lib/pathfinding/grid'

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

    expect(findPath(grid)).toMatchObject({ found: false, path: [] })
  })

  it('does not allow start or goal cells to become walls', () => {
    const grid = createDemoGrid()

    expect(toggleWall(grid, grid.start)).toEqual(grid)
    expect(toggleWall(grid, grid.goal)).toEqual(grid)
    expect(toggleWall(grid, { row: 0, col: 0 }).walls).toContain('0:0')
  })
})
