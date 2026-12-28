import type { ReactNode } from 'react'
import { InlineQuiz } from '@/features/assessment/inline-quiz'
import { ModuleContentNavigator } from '@/features/learning-navigation/module-content-navigator'
import { LearningHeader } from '@/features/learning-navigation/module-context-nav'
import type { VisualizerData } from '@/content/modules'

export function VisualizerWorkspace({ title, module, navigatorModules, questionsByLesson, lessonId = module.articleId, children }: VisualizerData & {
  title: string
  lessonId?: string
  children: ReactNode
}) {
  const practice = module.lessonPractice?.[lessonId]
  return (
    <div className="page-shell visualizer-page-shell">
      <LearningHeader module={module} current="Experiment" lessonId={lessonId} />
      <main className="app-page visualizer-page">
        <div className="app-shell app-shell-with-navigator visualizer-shell">
          <ModuleContentNavigator modules={navigatorModules} currentModuleId={module.id} kind="visualizer" />
          <section className="visualizer-workspace" aria-labelledby="visualizer-title">
            <header className="visualizer-heading">
              <h1 id="visualizer-title">{title}</h1>
            </header>
            {children}
            <div className="visualizer-assessment">
              <InlineQuiz moduleId={practice?.assessmentId ?? module.id}
                practiceHref={module.companionLesson?.articleId === lessonId ? module.companionLesson.practiceHref : module.practiceHref}
                questions={questionsByLesson[lessonId] ?? []} lessonId={lessonId} surface="visualizer" />
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
