'use client'

import Link from 'next/link'
import { Assessment } from '@/features/assessment/assessment'
import type { ReviewQuestion } from '@/content/questions/types'
import { useQuizSession } from '@/features/assessment/use-quiz-session'
import styles from './assessment.module.css'

export function InlineQuiz({ moduleId, practiceHref, questions, lessonId, surface, anchorId }: {
  moduleId: string
  practiceHref: string
  questions: ReviewQuestion[]
  lessonId: string
  surface: 'lesson' | 'visualizer'
  anchorId?: string
}) {
  if (!questions.length) return null
  const scope = `${surface}:${lessonId}`
  return <InlineAssessment key={`${moduleId}:${scope}`} moduleId={moduleId} practiceHref={practiceHref}
    questions={questions} scope={scope} anchorId={anchorId} />
}

function InlineAssessment({ moduleId, practiceHref, questions, scope, anchorId }: {
  moduleId: string
  practiceHref: string
  questions: ReviewQuestion[]
  scope: string
  anchorId?: string
}) {
  const session = useQuizSession(moduleId, questions, scope)
  return <Assessment questions={questions} session={session} anchorId={anchorId} className={styles.inline}
    links={<Link prefetch={false} href={practiceHref} className="text-link">Continue in Practice</Link>} />
}
