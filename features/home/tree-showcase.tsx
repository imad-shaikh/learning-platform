'use client'

import { useEffect, useRef, useState } from 'react'
import { showcasePose } from './tree-showcase-frames'
import styles from './home-stack.module.css'

const holdMs = 2350
const moveMs = 1050
const manualIdleMs = 5000

export function TreeShowcase({ active }: { active: boolean }) {
  const illustration = useRef<HTMLButtonElement>(null)
  const progress = useRef(0)
  const manual = useRef<{ target: number; resumeAt: number } | null>(null)
  const startManual = useRef<(() => void) | null>(null)
  const [position, setPosition] = useState(0)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(true)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function syncMotion() {
      setReduced(motion.matches)
      if (motion.matches) {
        progress.current = Math.round(progress.current)
        setPosition(progress.current)
        manual.current = null
      }
    }
    syncMotion()
    motion.addEventListener('change', syncMotion)

    let onscreen = false
    function syncVisibility() {
      setVisible(onscreen && document.visibilityState === 'visible')
    }
    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting
      syncVisibility()
    })
    observer.observe(illustration.current!)
    document.addEventListener('visibilitychange', syncVisibility)
    return () => {
      motion.removeEventListener('change', syncMotion)
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncVisibility)
    }
  }, [])

  useEffect(() => {
    if (!active || !visible || reduced) return
    let frame = 0
    let hold = 0
    let previousTime: number | undefined
    let target = 0

    function schedule() {
      const delay = manual.current ? Math.max(0, manual.current.resumeAt - performance.now()) : holdMs
      hold = window.setTimeout(() => {
        if (document.hidden) return
        manual.current = null
        begin()
      }, delay)
    }

    function advanceFrame(time: number) {
      frame = 0
      if (document.hidden) return

      const elapsed = previousTime === undefined ? 0 : Math.min(50, time - previousTime)
      previousTime = time
      const next = Math.min(target, progress.current + elapsed / moveMs)
      progress.current = next

      const start = target - 1
      const fraction = next - start
      // Smoothstep makes both the first and final moment of a rotation ease into the hold.
      setPosition(start + fraction * fraction * (3 - 2 * fraction))

      if (next < target) frame = requestAnimationFrame(advanceFrame)
      else schedule()
    }

    function begin() {
      if (document.hidden) return
      previousTime = undefined
      target = Math.floor(progress.current) + 1
      frame = requestAnimationFrame(advanceFrame)
    }

    startManual.current = () => {
      window.clearTimeout(hold)
      if (!frame) begin()
    }

    // Resume a paused rotation or honor an advance made just before the illustration became visible.
    if (!Number.isInteger(progress.current) || (manual.current?.target ?? 0) > progress.current) begin()
    else schedule()

    return () => {
      startManual.current = null
      cancelAnimationFrame(frame)
      window.clearTimeout(hold)
    }
  }, [active, visible, reduced])

  function advance() {
    const target = Math.floor(progress.current) + 1
    if (reduced) {
      progress.current = target
      setPosition(target)
      return
    }

    // Repeated input during a rotation claims that same destination and extends the manual hold.
    manual.current = { target, resumeAt: performance.now() + manualIdleMs }
    startManual.current?.()
  }

  const { nodes, edges } = showcasePose(position)
  return (
    <button
      ref={illustration}
      type="button"
      className={`${styles.object} ${styles.treeShowcase}`}
      onClick={advance}
      aria-label="Advance tree"
    >
      <svg viewBox="0 0 416 242" aria-hidden="true">
        <g className={styles.treeEdges} strokeWidth="2">
          {edges.map(({ from, to }, index) => <line key={index} x1={from.x} y1={from.y} x2={to.x} y2={to.y} />)}
        </g>
        {nodes.map(({ id, x, y, value }) => (
          <g key={id} data-tree-node={id} transform={`translate(${x} ${y})`}>
            <circle className={styles.treeNodes} r="17" strokeWidth="2" />
            <text className={styles.treeLabels} textAnchor="middle" y="0.34em" fontSize="14">{value}</text>
          </g>
        ))}
      </svg>
    </button>
  )
}
