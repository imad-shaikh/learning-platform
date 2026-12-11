'use client'

import { useEffect, useRef, useState } from 'react'
import { showcasePose } from './tree-showcase-frames'
import styles from './home-stack.module.css'

const holdMs = 2350
const moveMs = 1050

export function TreeShowcase({ active }: { active: boolean }) {
  const illustration = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const [position, setPosition] = useState(0)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(true)
  const [automatic, setAutomatic] = useState(true)
  const [requestedStep, setRequestedStep] = useState<number | null>(null)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    function syncMotion() {
      setReduced(motion.matches)
      if (motion.matches) {
        progress.current = Math.round(progress.current)
        setPosition(progress.current)
        setRequestedStep(null)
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
    if (!active || !visible || reduced || (!automatic && requestedStep === null)) return
    let frame = 0
    let hold = 0
    let previousTime: number | undefined
    let target = Math.floor(progress.current) + 1

    function advanceFrame(time: number) {
      const elapsed = previousTime === undefined ? 0 : Math.min(50, time - previousTime)
      previousTime = time
      const next = Math.min(target, progress.current + elapsed / moveMs)
      progress.current = next

      const start = target - 1
      const fraction = next - start
      // Smoothstep makes both the first and final moment of a rotation ease into the hold.
      setPosition(start + fraction * fraction * (3 - 2 * fraction))

      if (next < target) {
        frame = requestAnimationFrame(advanceFrame)
      } else if (automatic) {
        hold = window.setTimeout(begin, holdMs)
      } else {
        setRequestedStep(null)
      }
    }

    function begin() {
      previousTime = undefined
      target = requestedStep ?? Math.floor(progress.current) + 1
      frame = requestAnimationFrame(advanceFrame)
    }

    if (automatic && Number.isInteger(progress.current)) hold = window.setTimeout(begin, holdMs)
    else begin()

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(hold)
    }
  }, [active, visible, reduced, automatic, requestedStep])

  function advance() {
    setAutomatic(false)
    const next = Math.floor(progress.current) + 1
    if (reduced) {
      progress.current = next
      setPosition(next)
    } else {
      setRequestedStep(next)
    }
  }

  const { nodes, edges } = showcasePose(position)
  return (
    <div ref={illustration} className={`${styles.object} ${styles.treeShowcase}`}>
      <svg viewBox="0 0 416 242" role="img" aria-label="Binary search tree rotating through four shapes">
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
      <button
        type="button"
        className={styles.treeAdvance}
        onClick={advance}
        aria-label="Advance tree"
        title={automatic && !reduced ? 'Advance tree and stop autoplay' : 'Advance tree'}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 10h9m-4-4 4 4-4 4" />
        </svg>
      </button>
    </div>
  )
}
