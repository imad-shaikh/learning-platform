'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { Assessment } from '@/features/assessment/assessment'
import { ModuleContentNavigator } from '@/features/learning-navigation/module-content-navigator'
import { LearningHeader } from '@/features/learning-navigation/module-context-nav'
import { PracticeReference, type PracticeReferences } from '@/features/practice/practice-reference'
import type { ReviewQuestion } from '@/content/questions/types'
import type { LearningModuleSummary } from '@/content/modules'
import { useQuizSession } from '@/features/assessment/use-quiz-session'
import styles from './practice-workspace.module.css'

export function PracticeWorkspace({ module, navigatorModules, questions, references, title = `${module.title} review`, lessonId, switcher }: {
  module: LearningModuleSummary
  navigatorModules: LearningModuleSummary[]
  questions: ReviewQuestion[]
  references: PracticeReferences
  title?: string
  lessonId?: string
  switcher?: ReactNode
}) {
  const session = useQuizSession(module.id, questions)
  const question = session.question
  const reference = question && references.questions[question.id]
  const section = reference && references.sections[reference.section]
  return (
    <div className="page-shell">
      <LearningHeader module={module} current="Practice" lessonId={lessonId ?? question?.lessonId} />
      <main className={styles.page}>
        <div className={styles.layout}>
          <ModuleContentNavigator modules={navigatorModules} currentModuleId={module.id} kind="practice" />
          <div className={styles.column}>
            {switcher}
            <h1 className={styles.title}>{title}</h1>
            <Assessment questions={questions} session={session} promptId="practice-title"
              completionHeading="You finished this question bank." focusOnEntry
              links={session.complete ? <>
                <Link prefetch={false} href={`/learn/${module.articleId}`} className="button button-secondary">Read the lesson</Link>
                {module.simulationHref && <Link prefetch={false} href={module.simulationHref} className="text-link">Open simulation</Link>}
              </> : undefined}
              reference={question && section && <PracticeReference key={question.id} section={section} note={reference?.note} />} />
          </div>
        </div>
      </main>
    </div>
  )
}
