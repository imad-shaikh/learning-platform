'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createDemoGrid, findPath, pointKeyForTest, toggleWall, type PathfindingAlgorithm, type PathfindingGrid, type Point } from '@/features/simulations/pathfinding/engine/grid'
import styles from './pathfinding-hero-demo.module.css'

const initialWalls = ['0:3', '1:3', '1:6', '1:7', '2:7', '3:4', '3:5', '3:6', '4:2', '4:3', '4:6', '5:2', '5:6', '6:2']

function makeGrid(seed = 0): PathfindingGrid {
  const grid = createDemoGrid(seed)
  return { ...grid, cols: 10, goal: { row: 0, col: 9 }, walls: seed === 0 ? initialWalls : grid.walls }
}

const moves: Partial<Record<string, Point>> = {
  ArrowUp: { row: -1, col: 0 },
  ArrowDown: { row: 1, col: 0 },
  ArrowLeft: { row: 0, col: -1 },
  ArrowRight: { row: 0, col: 1 },
}

const algorithmLabel = (algorithm: PathfindingAlgorithm) => algorithm === 'a-star' ? 'A*' : algorithm.toUpperCase()

export function PathfindingHeroDemo() {
  const [grid, setGrid] = useState(() => makeGrid())
  const [algorithm, setAlgorithm] = useState<PathfindingAlgorithm>('bfs')
  const [visited, setVisited] = useState<string[]>([])
  const [path, setPath] = useState<string[]>([])
  const [metrics, setMetrics] = useState<{ explored: number; pathLength: number } | null>(null)
  const [seed, setSeed] = useState(0)
  const [running, setRunning] = useState(false)
  const [status, setStatus] = useState('')
  const [focusCell, setFocusCell] = useState('0:0')
  const timers = useRef<number[]>([])
  const gridRef = useRef<HTMLDivElement>(null)

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const reset = () => {
    clearTimers()
    setVisited([])
    setPath([])
    setMetrics(null)
    setRunning(false)
    setStatus('')
  }

  const newMaze = () => {
    const nextSeed = seed + 1
    setSeed(nextSeed)
    setGrid(makeGrid(nextSeed))
    reset()
  }

  const run = () => {
    reset()
    const result = findPath(grid, algorithm)
    const visitedKeys = result.visited.map(pointKeyForTest)
    const pathKeys = result.path.map(pointKeyForTest)
    const pathLength = Math.max(0, pathKeys.length - 1)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setRunning(true)
    setStatus(`${algorithmLabel(algorithm)} is exploring the grid.`)

    const finish = () => {
      setMetrics({ explored: visitedKeys.length, pathLength })
      setRunning(false)
      setStatus(result.found ? `Found a path through ${pathLength} steps.` : 'No path found. Try removing a wall.')
    }

    if (reducedMotion) {
      setVisited(visitedKeys)
      setPath(pathKeys)
      finish()
      return
    }

    visitedKeys.forEach((key, index) => timers.current.push(window.setTimeout(() => setVisited((current) => [...current, key]), index * 28)))
    const pathStart = visitedKeys.length * 28 + 100
    pathKeys.forEach((key, index) => timers.current.push(window.setTimeout(() => setPath((current) => [...current, key]), pathStart + index * 70)))
    timers.current.push(window.setTimeout(finish, pathStart + pathKeys.length * 70 + 100))
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, point: Point) {
    const offset = moves[event.key]
    if (!offset) return
    event.preventDefault()
    const row = Math.max(0, Math.min(grid.rows - 1, point.row + offset.row))
    const col = Math.max(0, Math.min(grid.cols - 1, point.col + offset.col))
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-cell="${row}:${col}"]`)?.focus()
  }

  function renderCell(point: Point) {
    const key = pointKeyForTest(point)
    const label = key === pointKeyForTest(grid.start) ? 'Start'
      : key === pointKeyForTest(grid.goal) ? 'Goal' : grid.walls.includes(key) ? 'Wall' : 'Open'
    const state = label !== 'Open' ? label.toLowerCase()
      : path.includes(key) ? 'path' : visited.includes(key) ? 'visited' : undefined

    return (
      <button
        key={key}
        type="button"
        role="gridcell"
        className={styles.cell}
        data-cell={key}
        data-state={state}
        tabIndex={key === focusCell ? 0 : -1}
        aria-label={`${label} cell, row ${point.row + 1}, column ${point.col + 1}`}
        aria-disabled={running || label === 'Start' || label === 'Goal'}
        onFocus={() => setFocusCell(key)}
        onKeyDown={(event) => moveFocus(event, point)}
        onClick={() => {
          if (running || label === 'Start' || label === 'Goal') return
          setGrid((current) => toggleWall(current, point))
          reset()
        }}
      >
        {label === 'Start' ? 'S' : label === 'Goal' ? 'G' : ''}
      </button>
    )
  }

  return (
    <section className={styles.demo} aria-labelledby="pathfinding-demo-title">
      <h3 id="pathfinding-demo-title" className={styles.visuallyHidden}>Find a route</h3>
      <div ref={gridRef} className={styles.grid} role="grid" aria-label="Editable pathfinding grid" aria-rowcount={grid.rows} aria-colcount={grid.cols}>
        {Array.from({ length: grid.rows }, (_, row) => (
          <div key={row} className={styles.gridRow} role="row">
            {Array.from({ length: grid.cols }, (_, col) => renderCell({ row, col }))}
          </div>
        ))}
      </div>
      <div className={styles.actions}>
        <div className={styles.controlGroup}>
          <select aria-label="Pathfinding algorithm" value={algorithm} disabled={running} onChange={(event) => {
            setAlgorithm(event.target.value as PathfindingAlgorithm)
            reset()
          }}>
            <option value="bfs">BFS</option><option value="dfs">DFS</option><option value="a-star">A*</option>
          </select>
          <button type="button" className={styles.primary} onClick={() => { if (!running) run() }} aria-disabled={running}>
            {running ? 'Exploring…' : `Run ${algorithmLabel(algorithm)}`}
          </button>
        </div>
        <div className={styles.controlGroup}>
          <button type="button" onClick={newMaze} disabled={running}>New maze</button>
          <button type="button" onClick={reset} disabled={running}>Reset</button>
        </div>
      </div>
      <div className={styles.output}>
        <p role="status">{status}</p>
        {metrics && (
          <div className={styles.metrics} aria-label="Pathfinding results">
            <span><strong>{metrics.explored}</strong> explored</span>
            <span><strong>{metrics.pathLength}</strong> path length</span>
          </div>
        )}
      </div>
    </section>
  )
}
