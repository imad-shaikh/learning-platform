'use client'

import { ArrowUpRight } from '@/components/control-icons'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { attemptedQuestionCount, correctQuestionCount, emptyProgress, loadModuleProgress, type ModuleProgress } from '@/lib/progress'
import type { LearningModule } from '@/lib/modules'

export function PracticeLibrary({ modules }: { modules: LearningModule[] }) {
  const [progressByModule, setProgressByModule] = useState<Record<string, ModuleProgress>>({})

  useEffect(() => {
    const nextProgress = Object.fromEntries(modules.map((module) => [module.id, loadModuleProgress(module.id, window.localStorage)]))
    setProgressByModule(nextProgress)
  }, [modules])

  return (
    <section className="library-list" aria-labelledby="practice-list-title">
      <div className="section-heading-row"><h2 id="practice-list-title">Question banks</h2><span className="muted-label">{modules.length} ready to review</span></div>
      <div className="library-module-list">{modules.map((module) => {
        const progress = progressByModule[module.id] ?? emptyProgress()
        const attempted = attemptedQuestionCount(progress)
        const correct = correctQuestionCount(progress)
        const actionLabel = attempted === 0 ? 'Start review' : attempted >= module.questions.length ? 'Review again' : 'Continue review'
        return <article className="library-module" key={module.id}><div className="library-module-copy"><p className="module-topic">{module.topicSlugs[0]}</p><h3>{module.title}</h3><p>{module.questions.length} questions with explanations, linked to the lesson{module.simulationHref ? ' and visualizer' : ''}.</p><p className="module-progress" aria-live="polite">{attempted === 0 ? 'Not started' : `${attempted} of ${module.questions.length} attempted · ${correct} correct`}</p></div><div className="library-module-actions"><Link href={module.practiceHref} className="button button-primary">{actionLabel} <ArrowUpRight /></Link><Link href={`/learn/${module.articleId}`} className="button button-secondary">Read lesson</Link></div></article>
      })}</div>
    </section>
  )
}
