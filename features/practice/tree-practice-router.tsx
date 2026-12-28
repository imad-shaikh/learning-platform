'use client'

import { useState } from 'react'
import type { PracticeQuestion } from '@/content/questions/types'
import type { LearningModuleSummary } from '@/content/modules'
import type { PracticeBlueprint } from '@/features/assessment/practice-session'
import { PracticePilot } from './practice-pilot'
import type { PracticeReferences } from './practice-reference'
import styles from './tree-practice-router.module.css'

export type TreeAssessment = {
  assessmentId: string
  lessonTitle: string
  bank: PracticeQuestion[]
  blueprint: PracticeBlueprint
  references: PracticeReferences
}

// Switches between the lesson-specific BST and AVL assessments on the shared module route. The initial
// selection follows the ?lesson query param so a link from the AVL lesson lands on the AVL bank. Each
// assessment keeps its own progress via its assessmentId, so completing BST never requires AVL.
export function TreePracticeRouter({ module, navigatorModules, assessments }: {
  module: LearningModuleSummary
  navigatorModules: LearningModuleSummary[]
  assessments: TreeAssessment[]
}) {
  const initial = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('lesson') ?? undefined
    : undefined
  const [activeId, setActiveId] = useState(
    assessments.find((assessment) => assessment.assessmentId === initial)?.assessmentId ?? assessments[0].assessmentId,
  )
  const active = assessments.find((assessment) => assessment.assessmentId === activeId) ?? assessments[0]

  const select = (assessmentId: string) => {
    setActiveId(assessmentId)
    const url = new URL(window.location.href)
    if (assessmentId === assessments[0].assessmentId) url.searchParams.delete('lesson')
    else url.searchParams.set('lesson', assessmentId)
    window.history.replaceState(null, '', url)
  }

  return (
    <div className={styles.router}>
      {assessments.length > 1 && (
        <div className={styles.lessonTabs} role="tablist" aria-label="Lesson assessment">
          {assessments.map((assessment) => (
            <button key={assessment.assessmentId} type="button" role="tab"
              aria-selected={assessment.assessmentId === activeId}
              className={assessment.assessmentId === activeId ? `${styles.lessonTab} ${styles.lessonTabActive}` : styles.lessonTab}
              onClick={() => select(assessment.assessmentId)}>{assessment.lessonTitle}</button>
          ))}
        </div>
      )}
      <PracticePilot key={active.assessmentId} module={module} navigatorModules={navigatorModules}
        bank={active.bank} blueprint={active.blueprint} references={active.references}
        assessmentId={active.assessmentId} />
    </div>
  )
}
