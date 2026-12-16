'use client'

import { useSyncExternalStore } from 'react'
import { loadModuleProgress, questionProgress } from '@/features/assessment/progress'
import { browserProgressStorage, subscribeBrowserProgress } from '@/features/assessment/progress-storage'

export function ModuleReviewCount({ moduleId, questionIds }: {
  moduleId: string
  questionIds: readonly string[]
}) {
  const attempted = useSyncExternalStore(
    subscribeBrowserProgress,
    () => questionProgress(loadModuleProgress(moduleId, browserProgressStorage()), questionIds).attempted,
    () => 0,
  )
  return questionIds.length > 0 && <span>{attempted} / {questionIds.length} reviewed</span>
}
