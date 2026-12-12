'use client'

import { ModuleContentNavigator } from '@/components/module-content-navigator'
import { LearningHeader } from '@/components/module-context-nav'
import type { PracticeReferences } from '@/components/practice-reference'
import { ReviewQuiz } from '@/components/review-quiz'
import { learningModules, type LearningModule } from '@/lib/modules'
import { useQuizSession } from '@/lib/use-quiz-session'

export function PracticeWorkspace({ module, introCopy, supportingCopy, references }: {
  module: LearningModule
  introCopy: string
  supportingCopy: string
  references: PracticeReferences
}) {
  const session = useQuizSession(module.id, module.questions)
  return (
    <div className="page-shell">
      <LearningHeader module={module} current="Practice" lessonId={session.question?.lessonId} />
      <main className="app-page">
        <div className="app-shell app-shell-with-navigator practice-shell">
          <ModuleContentNavigator modules={learningModules} currentModuleId={module.id} kind="practice" />
          <div className="practice-main-column">
            <div className="practice-page-intro"><h1>{module.title} review.</h1><p>{introCopy}</p></div>
            <ReviewQuiz module={module} supportingCopy={supportingCopy} references={references} session={session} />
          </div>
        </div>
      </main>
    </div>
  )
}
