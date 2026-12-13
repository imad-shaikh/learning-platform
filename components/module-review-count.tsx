'use client'

import { useSyncExternalStore } from 'react'
import { loadModuleProgress, questionProgress } from '@/lib/progress'
import { browserProgressStorage, subscribeBrowserProgress } from '@/lib/progress-storage'
import type { ReviewQuestion } from '@/content/questions/types'

export function ModuleReviewCount({ moduleId, questions }: {
  moduleId: string
  questions: Pick<ReviewQuestion, 'id'>[]
}) {
  const attempted = useSyncExternalStore(
    subscribeBrowserProgress,
    () => questionProgress(loadModuleProgress(moduleId, browserProgressStorage()), questions).attempted,
    () => 0,
  )
  return questions.length > 0 && <span>{attempted} / {questions.length} reviewed</span>
}
