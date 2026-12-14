import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight } from './control-icons'
import styles from './learn-layout.module.css'

export function LessonActivity({ children }: { children?: ReactNode }) {
  return <div className={styles.activity}>{children}</div>
}

export function LessonWorkedExample({ title, children }: { title: string; children?: ReactNode }) {
  return <div className={styles.workedExample}>
    <p className={styles.exampleTitle}><strong>Worked example</strong> · {title}</p>
    {children}
  </div>
}

export function CachingLessonIllustration() {
  return (
    <div className={styles.cacheIllustration} aria-hidden="true">
      <svg data-lesson-illustration viewBox="0 0 360 116" width="360" height="116">
        <rect x="68" y="34" width="224" height="70" rx="7" className={styles.cacheIllustrationBack} />
        <rect x="54" y="20" width="224" height="70" rx="7" className={styles.cacheIllustrationFront} />
        <path d="M70 55h192" />
        <text x="73" y="39">Cache</text>
        <text x="73" y="72">product:7</text>
        <text x="259" y="72" textAnchor="end" className={styles.cacheIllustrationHit}>hit</text>
      </svg>
    </div>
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
