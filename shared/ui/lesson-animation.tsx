'use client'

import { useEffect, useId, useState, type ReactNode } from 'react'
import styles from './lesson-animation.module.css'

type Motion = 'still' | 'manual' | 'automatic'

function useStepPlayback(stepCount: number, stepDurationMs: number) {
  const last = stepCount - 1
  const [playback, setPlayback] = useState<{ index: number; playing: boolean; motion: Motion }>({ index: 0, playing: false, motion: 'still' })
  const { index, playing } = playback

  useEffect(() => {
    if (!playing) return

    const timer = window.setTimeout(() => {
      setPlayback((current) => {
        if (current !== playback) return current
        const next = index + 1
        return { index: next, playing: next < last, motion: next < last ? 'automatic' : 'manual' }
      })
    }, stepDurationMs)

    return () => window.clearTimeout(timer)
  }, [index, last, playback, playing, stepDurationMs])

  function step(offset: -1 | 1) {
    setPlayback((current) => {
      const next = current.index + offset
      return next < 0 || next > last ? current : { index: next, playing: false, motion: 'manual' }
    })
  }

  function toggle() {
    if (last === 0) return
    setPlayback((current) => ({
      index: current.index === last ? 0 : current.index,
      playing: !current.playing,
      motion: 'automatic',
    }))
  }

  return {
    index,
    animate: playback.motion !== 'still',
    paused: playback.motion === 'automatic' && !playing,
    step,
    toggle,
    reset: () => setPlayback({ index: 0, playing: false, motion: 'still' }),
    playLabel: playing ? 'Pause' : index === last ? 'Replay' : 'Play',
  }
}

type LessonFrame = { id: string; label: string; caption: string }

export function LessonAnimation<Frame extends LessonFrame>({ title, frames, draw, testId, stepDurationMs = 1000, className, traceKind }: {
  title: string
  frames: readonly [Frame, ...Frame[]]
  draw: (frame: Frame, motion: { animate: boolean; paused: boolean }) => ReactNode
  testId: string
  stepDurationMs?: number
  className?: string
  traceKind?: string
}) {
  const { index, animate, paused, step, toggle, reset, playLabel } = useStepPlayback(frames.length, stepDurationMs)
  const frame = frames[index]
  const id = useId()
  return (
    <figure
      className={className ? `${styles.figure} ${className}` : styles.figure}
      data-testid={testId}
      data-trace={traceKind ? true : undefined}
      data-frame={frame.id}
      data-step={index + 1}
      aria-labelledby={`${id}-heading`}
    >
      <figcaption className={styles.header}>
        <div>
          {traceKind && <span className={styles.traceLabel}>Interactive explanation</span>}
          <strong id={`${id}-heading`}>{title}</strong>
        </div>
        <small aria-hidden={!traceKind}>{traceKind ?? `${index + 1} / ${frames.length}`}</small>
      </figcaption>

      {draw(frame, { animate, paused })}

      <p className={styles.caption} role="status" aria-live="polite" aria-atomic="true">
        <span className={styles.srOnly}>Step {index + 1} of {frames.length}. </span>
        {traceKind && <span className={styles.stepNumber} aria-hidden="true">Step {index + 1}/{frames.length}</span>}
        {traceKind ? <span><strong>{frame.label}</strong><br />{frame.caption}</span> : <><strong>{frame.label}.</strong> {frame.caption}</>}
      </p>

      <div className={styles.controls} role="group" aria-label="Example playback">
        <button type="button" aria-label="Previous step" aria-disabled={index === 0} onClick={() => step(-1)}>
          <span aria-hidden="true">←</span>{traceKind && ' Back'}
        </button>
        <button type="button" className={styles.play} onClick={toggle} disabled={frames.length < 2}>{playLabel}</button>
        <button type="button" aria-label="Next step" aria-disabled={index === frames.length - 1} onClick={() => step(1)}>
          Next <span aria-hidden="true">→</span>
        </button>
        <div className={styles.track} aria-hidden="true" hidden={Boolean(traceKind)}>
          {frames.map(({ id: frameId }, position) => (
            <span key={frameId} data-reached={position <= index} />
          ))}
        </div>
        <button type="button" onClick={reset}>Reset</button>
      </div>
    </figure>
  )
}
