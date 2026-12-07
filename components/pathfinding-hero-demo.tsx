'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { createDemoGrid, findPath, pointKeyForTest, toggleWall, type PathfindingGrid, type Point } from '@/lib/pathfinding/grid'

const cellLabel = (grid: PathfindingGrid, point: Point) => {
  const key = pointKeyForTest(point)
  if (pointKeyForTest(grid.start) === key) return 'Start'
  if (pointKeyForTest(grid.goal) === key) return 'Goal'
  if (grid.walls.includes(key)) return 'Wall'
  return 'Open'
}

export function PathfindingHeroDemo() {
  const [grid, setGrid] = useState(() => createDemoGrid())
  const [visited, setVisited] = useState<string[]>([])
  const [path, setPath] = useState<string[]>([])
  const [seed, setSeed] = useState(0)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('Click a cell to add a wall, then run BFS.')
  const timers = useRef<number[]>([])

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const reset = () => {
    clearTimers()
    setVisited([])
    setPath([])
    setRunning(false)
    setStatus('Click a cell to add a wall, then run BFS.')
  }

  const newMaze = () => {
    const nextSeed = seed + 1
    setSeed(nextSeed)
    setGrid(createDemoGrid(nextSeed))
    reset()
  }

  const run = () => {
    clearTimers()
    setVisited([])
    setPath([])
    const result = findPath(grid)
    const visitedKeys = result.visited.map(pointKeyForTest)
    const pathKeys = result.path.map(pointKeyForTest)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setRunning(true)
    setStatus(result.found ? 'BFS is exploring the grid.' : 'BFS could not reach the goal.')

    if (reducedMotion) {
      setVisited(visitedKeys)
      setPath(pathKeys)
      setRunning(false)
      setStatus(result.found ? `Found a path through ${pathKeys.length - 1} steps.` : 'No path found. Try removing a wall.')
      return
    }

    visitedKeys.forEach((key, index) => {
      timers.current.push(window.setTimeout(() => setVisited((current) => [...current, key]), index * 28))
    })
    const pathStart = visitedKeys.length * 28 + 100
    pathKeys.forEach((key, index) => {
      timers.current.push(window.setTimeout(() => setPath((current) => [...current, key]), pathStart + index * 70))
    })
    timers.current.push(window.setTimeout(() => {
      setRunning(false)
      setStatus(result.found ? `Found a path through ${pathKeys.length - 1} steps.` : 'No path found. Try removing a wall.')
    }, pathStart + pathKeys.length * 70 + 100))
  }

  return (
    <section className="pathfinding-demo" aria-labelledby="pathfinding-demo-title">
      <div className="pathfinding-heading">
        <div><h2 id="pathfinding-demo-title">Find a route</h2><p>Place a wall. Watch breadth-first search work.</p></div>
        <span className="pathfinding-method">BFS</span>
      </div>
      <div className="path-grid" role="grid" aria-label="Editable pathfinding grid" aria-rowcount={grid.rows} aria-colcount={grid.cols}>
        {Array.from({ length: grid.rows }, (_, row) => <div key={row} className="path-grid-row" role="row">
          {Array.from({ length: grid.cols }, (_, col) => {
            const point = { row, col }
            const key = pointKeyForTest(point)
            const isStart = key === pointKeyForTest(grid.start)
            const isGoal = key === pointKeyForTest(grid.goal)
            const isWall = grid.walls.includes(key)
            const isVisited = visited.includes(key)
            const isPath = path.includes(key)
            return <button key={key} type="button" role="gridcell" className={`path-cell ${isWall ? 'path-cell-wall' : ''} ${isStart ? 'path-cell-start' : ''} ${isGoal ? 'path-cell-goal' : ''} ${isVisited ? 'path-cell-visited' : ''} ${isPath ? 'path-cell-path' : ''}`} aria-rowindex={row + 1} aria-colindex={col + 1} aria-label={`${cellLabel(grid, point)} cell, row ${row + 1}, column ${col + 1}`} onClick={() => { if (!running) { setGrid((current) => toggleWall(current, point)); reset() } }} disabled={running}>{isStart ? 'S' : isGoal ? 'G' : ''}</button>
          })}
        </div>)}
      </div>
      <p className="pathfinding-status" aria-live="polite">{status}</p>
      <div className="pathfinding-actions"><button type="button" className="button button-primary" onClick={run} disabled={running}>{running ? 'Exploring…' : 'Run BFS'}</button><button type="button" className="button button-secondary" onClick={newMaze} disabled={running}>New maze</button><button type="button" className="button button-quiet" onClick={reset} disabled={running}>Reset</button></div>
      <Link href="/playground" className="pathfinding-link">Explore all visualizers <span aria-hidden="true">↗</span></Link>
    </section>
  )
}
