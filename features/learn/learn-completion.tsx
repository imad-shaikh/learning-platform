'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { lessonIsFinished } from '@/features/assessment/practice-session'
import { emptyProgress, loadModuleProgress, saveModuleProgress } from '@/features/assessment/progress'
import { browserProgressStorage, subscribeBrowserProgress } from '@/features/assessment/progress-storage'

export function LearnCompletion({ moduleId, practiceHref }: { moduleId: string; practiceHref?: string }) {
  const [progress, setProgress] = useState(emptyProgress)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const read = () => setProgress(loadModuleProgress(moduleId, browserProgressStorage()))
    read()
    setReady(true)
    return subscribeBrowserProgress(read)
  }, [moduleId])

  return <section aria-label="Lesson completion">
    <p role="status">{lessonIsFinished(progress, Boolean(practiceHref)) ? 'Lesson finished.' :
      progress.learnComplete ? 'Learn complete. Finish Practice to complete the lesson.' : ''}</p>
    {ready && !progress.learnComplete && <button type="button" className="button button-secondary" onClick={() => {
      const storage = browserProgressStorage()
      saveModuleProgress(moduleId, { ...loadModuleProgress(moduleId, storage), learnComplete: true }, storage)
    }}>Mark Learn complete</button>}
    {practiceHref && progress.learnComplete && !progress.practicePassed &&
      <Link prefetch={false} href={practiceHref} className="text-link">Go to Practice</Link>}
  </section>
}
