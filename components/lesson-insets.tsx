import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowUpRight } from './control-icons'
import styles from './learn-layout.module.css'

export function LessonActivity({ children }: { children?: ReactNode }) {
  return <div className={styles.activity}>{children}</div>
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
        <span>Try your own requests and cache capacity.</span>
      </span>
    </Link>
  )
}
