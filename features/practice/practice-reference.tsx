'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import styles from './practice-reference.module.css'

export type PracticeReferences = {
  questions: Record<string, { section: string; note?: string }>
  sections: Record<string, { title: string; href: string; excerpt: ReactNode }>
}

export function PracticeReference({
  section, note, compact = false,
}: {
  section: PracticeReferences['sections'][string]
  note?: string
  compact?: boolean
}) {
  if (compact) return (
    <details className={styles.compact}>
      <summary>
        <svg className="control-icon" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 4h5l2 2 2-2h5v12h-5l-2 2-2-2H3zM10 6v12" />
        </svg>
        Review concept
      </summary>
      <div className={styles.compactContent}>
        <strong>{section.title}</strong>
        <Link prefetch={false} href={section.href} className="text-link">Read this section in Learn</Link>
        {note && <p>{note}</p>}
      </div>
    </details>
  )

  return (
    <details className={styles.reference}>
      <summary>Lesson reference</summary>
      <div className={styles.content}>
        <h3>{section.title}</h3>
        {section.excerpt}
        {note && <p className={styles.note}>{note}</p>}
        <Link prefetch={false} href={section.href} className="text-link">Read this section in Learn</Link>
      </div>
    </details>
  )
}
