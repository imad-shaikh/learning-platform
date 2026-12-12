'use client'

import { ModuleContentNavigator } from '@/components/module-content-navigator'
import { LearningHeader } from '@/components/module-context-nav'
import type { PracticeReferences } from '@/components/practice-reference'
import { ReviewQuiz } from '@/components/review-quiz'
import { learningModules, type LearningModule } from '@/lib/modules'
import { useQuizSession } from '@/lib/use-quiz-session'
import styles from './review-quiz.module.css'

export function PracticeWorkspace({ module, references }: {
  module: LearningModule
  references: PracticeReferences
}) {
  const session = useQuizSession(module.id, module.questions)
  return (
    <div className="page-shell">
      <LearningHeader module={module} current="Practice" lessonId={session.question?.lessonId} />
      <main className={styles.page}>
        <div className={styles.layout}>
          <ModuleContentNavigator modules={learningModules} currentModuleId={module.id} kind="practice" />
          <div className={styles.column}>
            <h1 className={styles.title}>{module.title} review</h1>
            <ReviewQuiz module={module} references={references} session={session} />
          </div>
        </div>
      </main>
    </div>
  )
}
