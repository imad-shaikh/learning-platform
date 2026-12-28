'use client'

import { useEffect, useState } from 'react'
import type { PracticeQuestion, ReviewQuestion } from '@/content/questions/types'
import type { LearningModuleSummary } from '@/content/modules'
import type { PracticeBlueprint } from '@/features/assessment/practice-session'
import { PracticePilot } from './practice-pilot'
import { PracticeWorkspace } from './practice-workspace'
import type { PracticeReferences } from './practice-reference'
import styles from './tree-practice-router.module.css'

// assessmentId is the lesson id. A lesson without an approved assessment keeps its plain review questions.
export type TreeAssessment = { assessmentId: string; lessonTitle: string; references: PracticeReferences } & (
  | { bank: PracticeQuestion[]; blueprint: PracticeBlueprint }
  | { review: ReviewQuestion[] }
)

// Switches between the lesson-specific BST and AVL assessments on the shared module route. The initial
// selection follows the ?lesson query param so a link from the AVL lesson lands on the AVL bank. Each
// assessment keeps its own progress via its assessmentId, so completing BST never requires AVL.
export function TreePracticeRouter({ module, navigatorModules, assessments }: {
  module: LearningModuleSummary
  navigatorModules: LearningModuleSummary[]
  assessments: TreeAssessment[]
}) {
  const [activeId, setActiveId] = useState(assessments[0].assessmentId)
  // The static HTML has no query string, so read ?lesson after hydration.
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('lesson')
    if (requested && assessments.some((assessment) => assessment.assessmentId === requested)) setActiveId(requested)
  }, [assessments])
  const active = assessments.find((assessment) => assessment.assessmentId === activeId) ?? assessments[0]

  const select = (assessmentId: string) => {
    setActiveId(assessmentId)
    const url = new URL(window.location.href)
    if (assessmentId === assessments[0].assessmentId) url.searchParams.delete('lesson')
    else url.searchParams.set('lesson', assessmentId)
    window.history.replaceState(null, '', url)
  }

  const switcher = assessments.length > 1 && (
    <div className={styles.lessonTabs} role="tablist" aria-label="Lesson assessment">
      {assessments.map((assessment) => (
        <button key={assessment.assessmentId} type="button" role="tab"
          aria-selected={assessment.assessmentId === activeId}
          className={assessment.assessmentId === activeId ? `${styles.lessonTab} ${styles.lessonTabActive}` : styles.lessonTab}
          onClick={() => select(assessment.assessmentId)}>{assessment.lessonTitle}</button>
      ))}
    </div>
  )

  const title = `${active.lessonTitle} practice`
  if ('review' in active) return <PracticeWorkspace key={active.assessmentId} module={module} navigatorModules={navigatorModules}
    questions={active.review} references={active.references} title={title} lessonId={active.assessmentId} switcher={switcher} />
  return <PracticePilot key={active.assessmentId} module={module} navigatorModules={navigatorModules}
    bank={active.bank} blueprint={active.blueprint} references={active.references}
    assessmentId={active.assessmentId} title={title} switcher={switcher} />
}
