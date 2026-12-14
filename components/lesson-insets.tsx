import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight } from './control-icons'
import styles from './learn-layout.module.css'

export function LessonActivity({ children }: { children?: ReactNode }) {
  return <div className={styles.activity}>{children}</div>
}

export function LessonWorkedExample({ title, children }: { title: string; children?: ReactNode }) {
  return <div className={styles.workedExample}>
    <div className={styles.exampleLabel}>Worked example</div>
    <p className={styles.exampleTitle}>{title}</p>
    {children}
  </div>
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

export function CachingSimulatorPreview() {
  return (
    <Link className={styles.simulatorPreview} href="/playground/caching" prefetch={false}>
      <span className={styles.previewCache} aria-hidden="true">
        <span>Cache contents</span>
        <span><code>product:7</code><small>MRU</small></span>
        <span><code>user:42</code><small>LRU</small></span>
      </span>
      <span className={styles.previewCopy}>
        <strong>Open the Caching Simulator <ArrowUpRight /></strong>
        <span>Try your own requests, capacity, and eviction policy.</span>
      </span>
    </Link>
  )
}
