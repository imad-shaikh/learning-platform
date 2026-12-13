'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { Assessment } from '@/components/assessment'
import { questionsForLesson, type LearningModule } from '@/lib/modules'
import { useQuizSession } from '@/lib/use-quiz-session'
import styles from './assessment.module.css'

export function InlineQuiz({ module, lessonId, surface, anchorId }: {
  module: LearningModule
  lessonId: LearningModule['articleId']
  surface: 'lesson' | 'visualizer'
  anchorId?: string
}) {
  const questions = useMemo(() => questionsForLesson(module, lessonId), [module, lessonId])
  if (!questions.length) return null
  const scope = `${surface}:${lessonId}`
  return <InlineAssessment key={`${module.id}:${scope}`} module={module} questions={questions} scope={scope} anchorId={anchorId} />
}

function InlineAssessment({ module, questions, scope, anchorId }: {
  module: LearningModule
  questions: LearningModule['questions']
  scope: string
  anchorId?: string
}) {
  const session = useQuizSession(module.id, questions, scope)
  return <Assessment questions={questions} session={session} anchorId={anchorId} className={styles.inline}
    links={<Link href={module.practiceHref} className="text-link">Continue in Practice</Link>} />
}
