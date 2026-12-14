'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import styles from './lesson-formulas.module.css'

export function FormulaReferenceBack({ lessons, topicHref, topicTitle }: {
  lessons: readonly { id: string; title: string; hasFormulas: boolean }[]
  topicHref: string
  topicTitle: string
}) {
  const params = useSearchParams()
  const source = lessons.find(({ id }) => id === params.get('lesson'))
  const formulaLessons = lessons.filter(({ hasFormulas }) => hasFormulas)
  const lesson = source ?? (formulaLessons.length === 1 ? formulaLessons[0] : undefined)
  const review = lesson?.hasFormulas && (!source || params.get('from') === 'review')
  return <Link className={styles.backLink} href={lesson ? `/learn/${lesson.id}/${review ? '#formula-review' : ''}` : topicHref}>
    ← Back to {lesson?.title ?? topicTitle}{review && ' · Formula Review'}
  </Link>
}
