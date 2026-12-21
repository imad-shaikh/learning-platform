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
  return (
    <details className={styles.reference}>
      <summary>{compact ? "Concept reference" : "Lesson reference"}</summary>
      <div className={styles.content}>
        <h3>{section.title}</h3>
        {!compact && section.excerpt}
        {note && <p className={styles.note}>{note}</p>}
        <Link prefetch={false} href={section.href} className="text-link">Read this section in Learn</Link>
      </div>
    </details>
  )
}
