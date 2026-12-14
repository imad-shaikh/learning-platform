import Link from 'next/link'
import type { ReactNode } from 'react'
import { cachingLruExample, traceCache } from '@/lib/caching/lesson-trace'
import { ArrowUpRight } from './control-icons'
import styles from './learn-layout.module.css'

export function LessonActivity({ children }: { children?: ReactNode }) {
  return <div className={styles.activity}>{children}</div>
}

export function LessonWorkedExample({ number, title, children }: { number: string; title: string; children?: ReactNode }) {
  return <div className={styles.workedExample}>
    <p className={styles.exampleTitle}><span>Example {number}</span><strong>{title}</strong></p>
    {children}
  </div>
}

export function LessonSolution({ children }: { children?: ReactNode }) {
  return <div className={styles.solution}><p className={styles.solutionTitle}>Solution</p>{children}</div>
}

function LessonTraceSteps({ label, steps }: { label: string; steps: readonly { label: string; slots: readonly (string | undefined)[] }[] }) {
  return (
    <ol className={styles.traceSteps} aria-label={label}>
      {steps.map(({ label, slots }, index) => (
        <li key={index}>
          <small>{label}</small>
          {slots.map((value, position) => <span key={position} data-empty={value === undefined}>
            {value ?? <><span aria-hidden="true">—</span><span className="sr-only">Empty</span></>}
          </span>)}
        </li>
      ))}
    </ol>
  )
}

export function CachingEvictionSteps() {
  return <LessonTraceSteps label="Cache state after each request, most recent first" steps={cachingLruExample.map(({ lastAccess, entries }) => ({
    label: `Request ${lastAccess!.key}`,
    slots: [entries[0]?.key, entries[1]?.key],
  }))} />
}

export function CachingLessonIllustration() {
  return (
    <figure className={styles.cacheIllustration} data-lesson-illustration
      aria-label="The application requests a copy from the cache. The database holds the original.">
      <span><strong>Application</strong><small>Requests product</small></span>
      <span aria-hidden="true">→</span>
      <span><strong>Cache</strong><small>Reusable copy</small></span>
      <span aria-hidden="true">⋯</span>
      <span><strong>Database</strong><small>Source of truth</small></span>
    </figure>
  )
}

export function LessonSimulatorPreview({ href, kicker, title, description, preview }: {
  href: string
  kicker: string
  title: string
  description: string
  preview: ReactNode
}) {
  return (
    <Link className={styles.simulatorPreview} href={href} prefetch={false}>
      <span className={styles.previewCopy}>
        <span className={styles.previewKicker}>{kicker}</span>
        <strong>{title}</strong>
        <span>{description}</span>
        <span className={styles.previewAction}>Open simulator <ArrowUpRight /></span>
      </span>
      <span className={styles.previewCache} aria-hidden="true">{preview}</span>
    </Link>
  )
}

export function CachingSimulatorPreview() {
  const requests = cachingLruExample.slice(0, 3).map(({ lastAccess }) => lastAccess!.key)
  const capacity = 3
  const preview = traceCache(requests, capacity)[2]
  const filled = preview.entries.length
  return <LessonSimulatorPreview href="/playground/caching" kicker="Playground · Caching" title="Try the caching simulator"
    description="Change capacity, choose an eviction policy, and compare request sequences."
    preview={<>
      <span className={styles.previewLabel}>Cache <span>{filled} / {capacity}</span></span>
      <span className={styles.previewSlots}>
        {Array.from({ length: capacity }, (_, index) => <span key={index} data-empty={index >= filled}>{preview.entries[index]?.key ?? '—'}</span>)}
      </span>
      <span className={styles.previewMetrics}>
        <span>Requests<strong>{requests.join(' · ')}</strong></span>
        <span>Hit rate<strong>{Math.round(preview.metrics.hitRate * 100)}%</strong></span>
      </span>
    </>} />
}
